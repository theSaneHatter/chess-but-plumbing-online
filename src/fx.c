#include "fx.h"
#include "ui.h"
#include "util.h"

#include <math.h>

unsigned
fx_blend(unsigned first, unsigned second, float amount)
{
	unsigned r, g, b;

	amount = MAX(0.0f, MIN(1.0f, amount));
	r = (unsigned)(((first >> 16) & 255) * (1 - amount) + ((second >> 16) & 255) * amount);
	g = (unsigned)(((first >> 8) & 255) * (1 - amount) + ((second >> 8) & 255) * amount);
	b = (unsigned)((first & 255) * (1 - amount) + (second & 255) * amount);
	return (r << 16) | (g << 8) | b;
}

unsigned
fx_item_color(unsigned item)
{
	static const unsigned colors[NITEMS] = {
		0x9ab7b0, 0xf5dc6f, 0x72b85b, 0xa5adb9, 0xf5b94b
	};

	return item < NITEMS ? colors[item] : colors[0];
}

static float
random_unit(struct Effects *fx)
{
	fx->seed = fx->seed * UINT32_C(1664525) + UINT32_C(1013904223);
	return (float)(fx->seed >> 16) / 65535.0f;
}

static void
burst(struct Effects *fx, const struct Event *e)
{
	struct Particle *p;
	unsigned i, count;
	float angle, speed;

	count = e->kind == EV_DESTROY ? 20 : 8;
	for (i = 0; i < count && fx->n_particles < NPARTICLES; i++) {
		p = &fx->particles[fx->n_particles++];
		angle = random_unit(fx) * 6.2831853f;
		speed = 0.4f + random_unit(fx) * 1.4f;
		*p = (struct Particle){ e->to % BOARD + 0.5f, e->to / BOARD + 0.5f,
		    cosf(angle) * speed, sinf(angle) * speed - 0.4f, 0,
		    0.35f + random_unit(fx) * 0.45f,
		    e->kind == EV_HIT ? 0xf48567 : 0xf5d36b };
	}
}

void
fx_events(struct Effects *fx, const struct Event *events, unsigned count)
{
	const struct Event *e;
	float delay;
	unsigned i;

	delay = 0;
	for (i = 0; i < count; i++) {
		e = &events[i];
		if (e->from >= NCELLS || e->to >= NCELLS)
			continue;
		if (e->kind == EV_BUILD)
			fx->pop[e->to] = 1;
		if (e->kind == EV_ROTATE)
			fx->rotation[e->to] = 1;
		if (e->kind == EV_PULSE || e->kind == EV_ROTATE || e->kind == EV_HIT)
			fx->pulse[e->to] = 1;
		if (e->kind == EV_TURN)
			fx->turn = 1;
		if (e->kind == EV_DESTROY || e->kind == EV_HIT || e->kind == EV_BUILD)
			burst(fx, e);
		if (fx->n_motions < NMOTIONS) {
			fx->motions[fx->n_motions++] = (struct Motion){ *e, 0,
			    e->kind == EV_ITEM ? delay : 0, e->kind == EV_SHOT ? 0.45f : 0.4f };
			if (e->kind == EV_ITEM)
				delay += 0.16f;
		}
	}
}

void
fx_update(struct Effects *fx, float dt)
{
	struct Particle *p;
	struct Motion *m;
	unsigned i;

	dt = MAX(0, MIN(0.1f, dt));
	for (i = 0; i < NCELLS; i++) {
		fx->pulse[i] = MAX(0, fx->pulse[i] - dt * 2);
		fx->pop[i] = MAX(0, fx->pop[i] - dt * 3);
		fx->rotation[i] = MAX(0, fx->rotation[i] - dt * 4);
	}
	fx->turn = MAX(0, fx->turn - dt * 1.8f);
	for (i = 0; i < fx->n_motions;) {
		m = &fx->motions[i];
		m->age += dt;
		if (m->age >= m->delay + m->duration)
			*m = fx->motions[--fx->n_motions];
		else
			i++;
	}
	for (i = 0; i < fx->n_particles;) {
		p = &fx->particles[i];
		p->age += dt;
		p->x += p->vx * dt;
		p->y += p->vy * dt;
		p->vy += dt * 2;
		if (p->age >= p->life)
			*p = fx->particles[--fx->n_particles];
		else
			i++;
	}
}

int
fx_busy(const struct Effects *fx)
{
	return fx->n_motions > 0;
}

void
fx_draw(const struct Effects *fx, int bx, int by, int tile)
{
	const struct Motion *m;
	const struct Particle *p;
	float t, ease;
	int x, y, tx, ty, radius;
	unsigned i, color;

	for (i = 0; i < fx->n_motions; i++) {
		m = &fx->motions[i];
		if (m->age < m->delay)
			continue;
		t = (m->age - m->delay) / m->duration;
		ease = t * t * (3 - 2 * t);
		x = bx + m->event.from % BOARD * tile + tile / 2;
		y = by + m->event.from / BOARD * tile + tile / 2;
		tx = bx + m->event.to % BOARD * tile + tile / 2;
		ty = by + m->event.to / BOARD * tile + tile / 2;
		if (m->event.kind == EV_ITEM) {
			x += (int)((tx - x) * ease);
			y += (int)((ty - y) * ease);
			color = fx_item_color(m->event.item);
			ui_circle(x, y, 9, fx_blend(0x29382d, color, 0.3f));
			ui_circle(x, y, 5, color);
			ui_circle(x - 1, y - 1, 2, 0xffffff);
		} else if (m->event.kind == EV_SHOT) {
			color = fx_blend(0x74543c, 0xf8e59c, 1 - t);
			ui_line(x, y, tx, ty, MAX(1, (int)(10 * (1 - t))), color);
			ui_line(x, y, tx, ty, 2, 0xfff5d2);
		} else if (m->event.kind == EV_SELL) {
			radius = 4 + (int)(t * 24);
			color = fx_blend(0x29382d, 0xf5d36b, 1 - t);
			ui_line(tx - radius, ty, tx + radius, ty, 2, color);
			ui_line(tx, ty - radius, tx, ty + radius, 2, color);
		}
	}
	for (i = 0; i < fx->n_particles; i++) {
		p = &fx->particles[i];
		t = p->age / p->life;
		color = fx_blend(0x29382d, p->color, 1 - t);
		ui_circle(bx + (int)(p->x * tile), by + (int)(p->y * tile), MAX(1, (int)(4 * (1 - t))), color);
	}
}
