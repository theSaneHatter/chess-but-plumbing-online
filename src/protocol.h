#ifndef PROTOCOL_H
#define PROTOCOL_H

#include "game.h"

#include <stddef.h>

enum { STATE_SIZE = 4096, CELL_BYTES = 11 + INVENTORY, EVENT_BYTES = 5 };

int game_pack(const struct Game *, char *, size_t);
int game_unpack(struct Game *, const char *);
int action_parse(struct Action *, const char *);
int action_pack(const struct Action *, char *, size_t);

#endif
