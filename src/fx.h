#ifndef FX_H
#define FX_H

#include "game.h"

enum { NMOTIONS = 96, NPARTICLES = 192 };

struct Motion {
	struct Event event;
	float age, delay, duration;
};

struct Particle {
	float x, y, vx, vy, age, life;
	unsigned color;
};

struct Effects {
	struct Motion motions[NMOTIONS];
	struct Particle particles[NPARTICLES];
	float pulse[NCELLS], pop[NCELLS], rotation[NCELLS];
	float turn;
	unsigned n_motions, n_particles;
	uint32_t seed;
};

unsigned fx_blend(unsigned, unsigned, float);
unsigned fx_item_color(unsigned);
void fx_events(struct Effects *, const struct Event *, unsigned);
void fx_update(struct Effects *, float);
int fx_busy(const struct Effects *);
void fx_draw(const struct Effects *, int, int, int);

#endif
