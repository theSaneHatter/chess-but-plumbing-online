#include "game.h"
#include "pieces.h"
#include "util.h"

#include <string.h>

static const int dx[] = { 0, 1, 0, -1 };
static const int dy[] = { -1, 0, 1, 0 };

static int
neighbor(int i, unsigned dir)
{
	int x, y;

	x = i % BOARD + dx[dir];
	y = i / BOARD + dy[dir];
	return x < 0 || x >= BOARD || y < 0 || y >= BOARD ? -1 : y * BOARD + x;
}

static void
event(struct Game *g, unsigned kind, int from, int to, unsigned item, unsigned amount)
{
	if (g->n_events < NEVENTS)
		g->events[g->n_events++] = (struct Event){ (unsigned char)kind,
		    (unsigned char)from, (unsigned char)to, (unsigned char)item, (unsigned char)amount };
}

// both base tiles use one health and inventory record
int
game_anchor(const struct Game *g, int i)
{
	if (i >= 0 && i < NCELLS && g->cells[i].type == BASE)
		return g->cells[i].owner == 1 ? 60 : 3;
	return i;
}

static void
put(struct Game *g, int x, int y, unsigned type, unsigned owner, unsigned dir)
{
	struct Cell c = { 0 };

	c.type = (unsigned char)type;
	c.owner = (unsigned char)owner;
	c.dir = (unsigned char)dir;
	c.hp = (unsigned char)pieces[type].health;
	if (type >= TREE && type <= GOLD_ROCK)
		c.resources = type == GOLD_ROCK ? 3 : 4;
	g->cells[y * BOARD + x] = c;
}

static uint32_t
random_next(struct Game *g)
{
	g->seed = g->seed * UINT32_C(1664525) + UINT32_C(1013904223);
	return g->seed;
}

void
game_setup(struct Game *g, unsigned flags, uint32_t seed)
{
	unsigned i, x, y;

	memset(g, 0, sizeof(*g));
	g->active = g->turn = 1;
	g->flags = flags & GODMODE;
	g->seed = seed;
	g->scrap[0] = flags & GODMODE ? 9999 : 40;
	g->scrap[1] = flags & GODMODE ? 9999 : 20;
	g->rotations[0] = g->rotations[1] = 2;
	memcpy(g->stock[0], base_pack.stock, sizeof(g->stock[0]));
	memcpy(g->stock[1], base_pack.stock, sizeof(g->stock[1]));
	put(g, 3, 7, BASE, 1, NORTH);
	put(g, 4, 7, BASE, 1, NORTH);
	put(g, 3, 0, BASE, 2, SOUTH);
	put(g, 4, 0, BASE, 2, SOUTH);
	for (i = 0; i < 5; i++) {
		x = (random_next(g) >> 16) % 7;
		y = (random_next(g) >> 16) % 4 + 2;
		if (!g->cells[y * BOARD + x].type)
			put(g, (int)x, (int)y, i % 2 ? TREE : ROCK, 0, NORTH);
	}
}

void
game_init(struct Game *g)
{
	game_setup(g, 0, 1);
}

void
game_tutorial(struct Game *g, unsigned lesson)
{
	unsigned i;

	game_setup(g, GODMODE, 1);
	for (i = 0; i < NCELLS; i++)
		if (g->cells[i].type != BASE)
			memset(&g->cells[i], 0, sizeof(g->cells[i]));
	if (lesson == 0) {
		put(g, 2, 5, CHEST, 1, NORTH);
		put(g, 5, 5, CHEST, 1, NORTH);
		g->cells[42].items = 1;
		g->cells[42].inv[0] = WOOD;
		g->stock[0][PIPE] = 2;
	} else {
		put(g, 2, 5, GENERATOR, 1, NORTH);
		put(g, 3, 5, PIPE, 1, EAST);
		put(g, 4, 5, lesson == 2 ? HARVESTER : CHIPPER, 1, NORTH);
		if (lesson == 2) {
			put(g, 4, 4, ROCK, 0, NORTH);
			put(g, 5, 5, CHEST, 1, NORTH);
			g->cells[44].out = EAST + 1;
			g->cells[60].items = g->cells[59].items = 1;
			g->cells[60].inv[0] = g->cells[59].inv[0] = WOOD;
		} else if (lesson == 3) {
			put(g, 4, 2, CHIPPER, 2, SOUTH);
		}
	}
}

static void
sync_bases(struct Game *g)
{
	g->cells[59].hp = g->cells[60].hp;
	g->cells[4].hp = g->cells[3].hp;
	g->cells[59].items = g->cells[60].items;
	g->cells[4].items = g->cells[3].items;
	memcpy(g->cells[59].inv, g->cells[60].inv, INVENTORY);
	memcpy(g->cells[4].inv, g->cells[3].inv, INVENTORY);
}

static int
transfer(struct Game *g, int from, int to)
{
	struct Cell *src, *dst;
	unsigned item;
	int a, b;

	if (from < 0 || to < 0)
		return 0;
	a = game_anchor(g, from);
	b = game_anchor(g, to);
	src = &g->cells[a];
	dst = &g->cells[b];
	if (a == b || !src->items || dst->items >= game_capacity(dst->type))
		return 0;
	// inventories are stacks: the newest item leaves first
	item = src->inv[--src->items];
	src->inv[src->items] = NO_ITEM;
	dst->inv[dst->items++] = (unsigned char)item;
	event(g, EV_ITEM, from, to, item, 1);
	return 1;
}

static void
store(struct Cell *c)
{
	unsigned i, n;

	for (i = n = 0; i < c->items; i++) {
		if (c->inv[i] == ENERGY) {
			c->energy = (unsigned char)MIN(255, c->energy + 1);
		} else {
			c->inv[n++] = c->inv[i];
		}
	}
	memset(c->inv + n, 0, INVENTORY - n);
	c->items = (unsigned char)n;
}

static void
step(struct Game *g, int i)
{
	struct Cell *c, *resource;
	unsigned k, dir, mask, item;
	int out, src, dest;

	c = &g->cells[i];
	c->done = 1;
	event(g, EV_PULSE, i, i, ENERGY, 1);
	switch (c->type) {
	case GENERATOR:
		if (!c->items)
			c->inv[c->items++] = ENERGY;
		break;
	case PIPE:
		if (!c->items) {
			mask = game_inputs(c);
			// keep east/south/west/north priority when several inputs can supply an item
			for (k = 0; k < 4; k++) {
				dir = (k + EAST) % 4;
				if (!(mask & (1u << dir)))
					continue;
				src = neighbor(i, dir);
				if (transfer(g, src, i))
					break;
			}
		}
		out = game_output(c);
		if (out >= 0)
			transfer(g, i, neighbor(i, (unsigned)out));
		break;
	case HARVESTER:
		store(c);
		dest = neighbor(i, c->dir);
		if (dest >= 0 && c->energy && c->items < game_capacity(c->type)) {
			resource = &g->cells[dest];
			if (resource->resources) {
				item = resource->type == TREE ? WOOD : resource->type == ROCK ? STONE : GOLD;
				c->energy--;
				c->inv[c->items++] = (unsigned char)item;
				resource->resources--;
				event(g, EV_ITEM, dest, i, item, 1);
				if (!resource->resources) {
					memset(resource, 0, sizeof(*resource));
					event(g, EV_DESTROY, dest, dest, item, 1);
				}
			}
		}
		break;
	case CHIPPER:
		store(c);
		break;
	default:
		break;
	}
	if ((c->type == GENERATOR || c->type == HARVESTER) && c->out)
		transfer(g, i, neighbor(i, c->out - 1));
}

static void
hurt(struct Game *g, int i, unsigned damage)
{
	struct Cell *target;
	int anchor;

	anchor = game_anchor(g, i);
	target = &g->cells[anchor];
	target->flags |= DAMAGED;
	target->hp = (unsigned char)(target->hp > damage ? target->hp - damage : 0);
	event(g, EV_HIT, i, i, NO_ITEM, damage);
	if (!target->hp) {
		event(g, EV_DESTROY, i, i, NO_ITEM, 1);
		if (target->type == BASE)
			g->winner = 3 - target->owner;
		else
			memset(target, 0, sizeof(*target));
	}
}

static const char *
activate(struct Game *g, int i)
{
	struct Cell *c, *target;
	unsigned distance, owner;
	int j, last;

	c = &g->cells[i];
	if (c->type != CHIPPER)
		return "This piece has no activate action";
	if (!c->energy)
		return "Not enough stored energy; sequence this piece first";
	c->energy--;
	last = i;
	owner = c->owner;
	for (distance = 1, j = i; distance <= 4; distance++) {
		j = neighbor(j, c->dir);
		if (j < 0)
			break;
		last = j;
		target = &g->cells[game_anchor(g, j)];
		if (!target->type)
			continue;
		hurt(g, j, 1);
		break;
	}
	event(g, EV_SHOT, i, last, owner, 1);
	return NULL;
}

static void
end_turn(struct Game *g)
{
	struct Cell *c;
	unsigned i, owner;

	if (g->active == 2)
		g->turn = MIN(999999, g->turn + 1);
	g->active = 3 - g->active;
	g->scrap[g->active - 1] = MIN(9999, g->scrap[g->active - 1] + 30);
	g->rotations[g->active - 1] = 2;
	for (i = 0; i < NCELLS; i++) {
		c = &g->cells[i];
		c->done = 0;
		c->flags &= (unsigned char)~ROTATED;
		if (c->flags & REPACKING) {
			owner = c->owner - 1;
			if (g->stock[owner][c->type] < 255)
				g->stock[owner][c->type]++;
			event(g, EV_PACK, (int)i, (int)i, NO_ITEM, 1);
			memset(c, 0, sizeof(*c));
		}
	}
	event(g, EV_TURN, 0, 0, g->active, 1);
}

static const char *
apply(struct Game *g, unsigned player, const struct Action *a)
{
	struct Cell *c;
	unsigned actor, index;
	int i, cost;
	unsigned flags;
	uint32_t seed;

	if (player < 1 || player > 2 || a->kind >= NACTIONS)
		return "Invalid action";
	if (a->kind == RESET) {
		if (!g->winner)
			return "Finish this match before starting a rematch";
		flags = g->flags;
		seed = g->seed;
		game_setup(g, flags, seed);
		return NULL;
	}
	if (g->winner)
		return "Match finished";
	if (player != g->active)
		return "Wait for your turn";
	actor = player - 1;
	if (a->kind == END) {
		end_turn(g);
		return NULL;
	}
	if (a->kind == BUY) {
		if (!game_available(a->type))
			return "That piece is not in this match's shop";
		if (g->stock[actor][a->type] == 255)
			return "Inventory is full for that piece";
		if (g->scrap[actor] < pieces[a->type].cost)
			return "Not enough scrap";
		g->scrap[actor] -= pieces[a->type].cost;
		g->stock[actor][a->type]++;
		return NULL;
	}
	if (a->x >= BOARD || a->y >= BOARD)
		return "Outside the board";
	i = (int)(a->y * BOARD + a->x);
	c = &g->cells[i];
	if (a->kind == PLACE) {
		if (!game_available(a->type) || a->dir > WEST || a->variant > 7)
			return "Invalid piece";
		if (c->type)
			return "That tile is occupied";
		if (game_banned(player, a->type, a->x, a->y))
			return "This piece cannot be placed on that tile";
		if (!g->stock[actor][a->type])
			return "Buy this piece in the shop first";
		cost = game_cost(player, a->type, a->y);
		if (g->scrap[actor] < (unsigned)cost)
			return "Not enough scrap for this tile's placement cost";
		put(g, (int)a->x, (int)a->y, a->type, player, a->dir);
		c->variant = (unsigned char)(a->type == PIPE ? a->variant : 0);
		g->scrap[actor] -= (unsigned)cost;
		g->stock[actor][a->type]--;
		event(g, EV_BUILD, i, i, a->type, 1);
		return NULL;
	}
	if (!c->type || c->owner != player)
		return "Select one of your pieces";
	if (c->type == BASE && a->kind != SELL)
		return "That action is not available for a base";
	switch (a->kind) {
	case ROTATE:
	case VARIANT:
		if (a->kind == VARIANT && (c->type != PIPE || a->type > 7))
			return "Invalid pipe variant";
		// turning and reshaping share a reservation; repeat edits are free
		if (!(c->flags & ROTATED)) {
			if (!g->rotations[actor])
				return a->kind == ROTATE ? "Rotate at most two different pieces per turn" :
				    "Reconfigure at most two different pieces per turn";
			g->rotations[actor]--;
			c->flags |= ROTATED;
		}
		if (a->kind == VARIANT) {
			c->variant = (unsigned char)a->type;
		} else {
			c->dir = (unsigned char)((c->dir + 1) % 4);
			event(g, EV_ROTATE, i, i, NO_ITEM, 1);
		}
		break;
	case DELETE:
		memset(c, 0, sizeof(*c));
		event(g, EV_DESTROY, i, i, NO_ITEM, 1);
		break;
	case REPACK:
		if (c->flags & DAMAGED)
			return "Damaged pieces cannot be repackaged";
		c->flags ^= REPACKING;
		break;
	case STEP:
		if (!game_sequences(c->type))
			return "This piece has no sequence action";
		if (c->done)
			return "Already sequenced this turn";
		step(g, i);
		break;
	case FIRE:
		return activate(g, i);
	case OUTPUT:
		if ((c->type != GENERATOR && c->type != HARVESTER) || a->type > 4)
			return "Invalid auto-output configuration";
		c->out = (unsigned char)a->type;
		break;
	case SELL:
		if (c->type != BASE)
			return "Resources can be sold only at your base";
		c = &g->cells[game_anchor(g, i)];
		index = a->type;
		if (index >= c->items)
			return "Select a resource in the base inventory";
		g->scrap[actor] = MIN(9999, g->scrap[actor] + game_sale(c->inv[index]));
		event(g, EV_SELL, i, i, c->inv[index], 1);
		c->items--;
		memmove(c->inv + index, c->inv + index + 1, c->items - index);
		c->inv[c->items] = NO_ITEM;
		break;
	default:
		return "Invalid action";
	}
	return NULL;
}

const char *
game_apply(struct Game *g, unsigned player, const struct Action *a)
{
	struct Game next;
	const char *error;

	// rejections must leave resources, events and the revision untouched
	next = *g;
	next.n_events = 0;
	memset(next.events, 0, sizeof(next.events));
	error = apply(&next, player, a);
	if (error)
		return error;
	sync_bases(&next);
	next.revision = g->revision >= 99999999 ? 1 : g->revision + 1;
	*g = next;
	return NULL;
}
