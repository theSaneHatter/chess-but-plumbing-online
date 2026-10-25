#include "pieces.h"
#include "util.h"

const struct Piece pieces[NPIECES] = {
	[EMPTY]     = { "Empty",           0, 0, 0, 0, 0 },
	[BASE]      = { "Base",            0, 5, 5, 0, 0 },
	[PIPE]      = { "Pipe",           10, 1, 1, PACK_BASE, PIECE_SHOP | PIECE_SEQUENCE },
	[GENERATOR] = { "Generator",      30, 2, 1, PACK_BASE, PIECE_SHOP | PIECE_SEQUENCE | PIECE_PRODUCTION },
	[CHEST]     = { "Chest",          25, 3, 4, PACK_BASE, PIECE_SHOP | PIECE_RESTRICTED },
	[HARVESTER] = { "Harvester",      40, 3, 3, PACK_BASE, PIECE_SHOP | PIECE_SEQUENCE | PIECE_PRODUCTION },
	[CHIPPER]   = { "Chipper",        25, 2, 2, PACK_BASE, PIECE_SHOP | PIECE_SEQUENCE },
	[TREE]      = { "Tree",            0, 3, 0, 0, 0 },
	[ROCK]      = { "Rock",            0, 3, 0, 0, 0 },
	[GOLD_ROCK] = { "Gold rock",       0, 3, 0, 0, 0 }
};

const struct Pack base_pack = {
	.name = "Base Pack",
	.description = "pieces: pipe, chest, harvester, generator, chipper",
	.mask = PACK_BASE,
	.stock = { [PIPE] = 3, [GENERATOR] = 1 },
	.shortcuts = { PIPE, GENERATOR, CHEST, HARVESTER, CHIPPER }
};

const char *const item_names[NITEMS] = {
	"Empty", "Energy", "Wood", "Stone", "Gold"
};
const char *const pipe_names[8] = {
	"Straight", "Left turn", "Right turn", "Two inputs", "Back + left",
	"Back + right", "Three inputs", "Intake"
};

unsigned
game_health(unsigned type)
{
	return type < NPIECES ? pieces[type].health : 0;
}

int
game_capacity(unsigned type)
{
	return type < NPIECES ? (int)pieces[type].capacity : 0;
}

int
game_sequences(unsigned type)
{
	return type < NPIECES && (pieces[type].traits & PIECE_SEQUENCE);
}

int
game_available(unsigned type)
{
	return type < NPIECES && (pieces[type].traits & PIECE_SHOP) &&
	    (pieces[type].packs & base_pack.mask);
}

// masks describe a north-facing pipe; rotate them with the piece
unsigned
game_inputs(const struct Cell *c)
{
	static const unsigned inputs[] = { 4, 4, 4, 10, 12, 6, 14, 4 };
	unsigned mask, dir;

	mask = 0;
	for (dir = 0; dir < 4; dir++)
		if (inputs[c->variant % 8] & (1u << dir))
			mask |= 1u << ((dir + c->dir) % 4);
	return mask;
}

int
game_output(const struct Cell *c)
{
	static const int output[] = { NORTH, WEST, EAST, NORTH, NORTH, NORTH, NORTH, -1 };
	int dir;

	dir = output[c->variant % 8];
	return dir < 0 ? -1 : (dir + c->dir) % 4;
}

int
game_cost(unsigned player, unsigned type, unsigned y)
{
	static const unsigned logistics[] = { 12, 10, 5, 2, 0, 0, 0, 0 };
	static const unsigned production[] = { 20, 16, 10, 8, 5, 0, 0, 0 };
	unsigned row;

	if (player < 1 || player > 2 || type < PIPE || type >= NPIECES || y >= BOARD)
		return -1;
	row = player == 1 ? y : BOARD - 1 - y;
	return (int)((pieces[type].traits & PIECE_PRODUCTION)
	    ? production[row] : logistics[row]);
}

int
game_banned(unsigned player, unsigned type, unsigned x, unsigned y)
{
	unsigned row;

	if (player < 1 || player > 2 || type >= NPIECES || x >= BOARD || y >= BOARD)
		return 1;
	row = player == 1 ? y : BOARD - 1 - y;
	if (!(pieces[type].traits & PIECE_RESTRICTED))
		return (row == 0 && (x == 2 || x == 5)) || (row == 1 && (x == 3 || x == 4));
	return (row == 0 && x != 3 && x != 4) ||
	    (row == 1 && x >= 2 && x <= 5) || (row == 2 && (x == 3 || x == 4));
}

unsigned
game_sale(unsigned item)
{
	static const unsigned values[NITEMS] = { 0, 0, 24, 20, 34 };

	return item < NITEMS ? values[item] : 0;
}