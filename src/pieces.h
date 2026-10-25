#ifndef PIECES_H
#define PIECES_H

#include "game.h"

enum { PACK_BASE = 1 };
enum { PIECE_SHOP = 1, PIECE_SEQUENCE = 2, PIECE_PRODUCTION = 4,
	PIECE_RESTRICTED = 8 };

struct Piece {
	const char *name;
	unsigned cost, health, capacity, packs, traits;
};

struct Pack {
	const char *name, *description;
	unsigned mask;
	unsigned char stock[NPIECES];
	unsigned shortcuts[5];
};

extern const struct Piece pieces[NPIECES];
extern const struct Pack base_pack;
extern const char *const item_names[NITEMS];
extern const char *const pipe_names[8];

#endif
