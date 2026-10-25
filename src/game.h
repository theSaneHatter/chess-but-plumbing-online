#ifndef GAME_H
#define GAME_H

#include <stdint.h>

enum { BOARD = 8, NCELLS = BOARD * BOARD, INVENTORY = 6, NEVENTS = 32 };
enum { EMPTY, BASE, PIPE, GENERATOR, CHEST, HARVESTER, CHIPPER,
	TREE, ROCK, GOLD_ROCK, NPIECES };
enum { NO_ITEM, ENERGY, WOOD, STONE, GOLD, NITEMS };
enum { NORTH, EAST, SOUTH, WEST };
enum { PLACE, ROTATE, DELETE, STEP, FIRE, END, RESET, BUY, OUTPUT,
	VARIANT, REPACK, SELL, NACTIONS };
// overlapping bits are safe only when cell and game flags stay separate
enum { DAMAGED = 1, REPACKING = 2, ROTATED = 4 };
enum { GODMODE = 1 };
enum { EV_BUILD, EV_PULSE, EV_ITEM, EV_SHOT, EV_HIT, EV_DESTROY,
	EV_TURN, EV_SELL, EV_PACK, EV_ROTATE };

struct Cell {
	unsigned char type, owner, dir, hp, items, energy, done;
	unsigned char variant, out, flags, resources;
	unsigned char inv[INVENTORY];
};

struct Event {
	unsigned char kind, from, to, item, amount;
};

struct Game {
	struct Cell cells[NCELLS];
	unsigned turn, active, winner, flags, revision;
	uint32_t seed;
	unsigned scrap[2], rotations[2];
	unsigned char stock[2][NPIECES];
	struct Event events[NEVENTS];
	unsigned n_events;
};

// actions reuse type for command values to keep one small command record
struct Action {
	unsigned kind, x, y, type, dir, variant;
};

void game_init(struct Game *);
void game_setup(struct Game *, unsigned, uint32_t);
void game_tutorial(struct Game *, unsigned);
const char *game_apply(struct Game *, unsigned, const struct Action *);
int game_cost(unsigned, unsigned, unsigned);
int game_banned(unsigned, unsigned, unsigned, unsigned);
unsigned game_inputs(const struct Cell *);
int game_output(const struct Cell *);
unsigned game_health(unsigned);
int game_capacity(unsigned);
int game_sequences(unsigned);
int game_available(unsigned);
unsigned game_sale(unsigned);
int game_anchor(const struct Game *, int);

#endif
