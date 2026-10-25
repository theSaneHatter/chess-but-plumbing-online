#include "protocol.h"
#include "util.h"

#include <stdio.h>
#include <string.h>

static const char *action_names[] = {
	"PLACE", "ROTATE", "DELETE", "STEP", "FIRE", "END", "RESET", "BUY",
	"OUTPUT", "VARIANT", "REPACK", "SELL"
};
static const char hex[] = "0123456789abcdef";

static unsigned
split(char *s, char **v, unsigned max)
{
	unsigned n;

	for (n = 0; *s;) {
		if (*s == ' ' || *s == '\r') {
			s++;
			continue;
		}
		if (n == max)
			return max + 1;
		v[n++] = s;
		while (*s && *s != ' ' && *s != '\r')
			s++;
		if (*s)
			*s++ = '\0';
	}
	return n;
}

int
action_parse(struct Action *a, const char *s)
{
	char buf[128], *v[6];
	unsigned n, kind, values[5], k, expected;

	if (strlcpy(buf, s, sizeof(buf)) >= sizeof(buf))
		return 0;
	n = split(buf, v, LEN(v));
	if (!n || n > LEN(v))
		return 0;
	for (kind = 0; kind < LEN(action_names); kind++)
		if (!strcmp(v[0], action_names[kind]))
			break;
	if (kind == NACTIONS)
		return 0;
	expected = kind == PLACE ? 6 : kind == END || kind == RESET ? 1 :
	    kind == BUY ? 2 : kind == OUTPUT || kind == VARIANT || kind == SELL ? 4 : 3;
	if (n != expected)
		return 0;
	memset(values, 0, sizeof(values));
	for (k = 1; k < n; k++)
		if (!parse_uint(v[k], 255, &values[k - 1]))
			return 0;
	if (kind == BUY)
		*a = (struct Action){ kind, 0, 0, values[0], 0, 0 };
	else
		*a = (struct Action){ kind, values[0], values[1], values[2], values[3], values[4] };
	return 1;
}

int
action_pack(const struct Action *a, char *s, size_t size)
{
	int n;

	if (a->kind >= NACTIONS)
		return 0;
	if (a->kind == PLACE)
		n = snprintf(s, size, "PLACE %u %u %u %u %u", a->x, a->y, a->type, a->dir, a->variant);
	else if (a->kind == END || a->kind == RESET)
		n = snprintf(s, size, "%s", action_names[a->kind]);
	else if (a->kind == BUY)
		n = snprintf(s, size, "BUY %u", a->type);
	else if (a->kind == OUTPUT || a->kind == VARIANT || a->kind == SELL)
		n = snprintf(s, size, "%s %u %u %u", action_names[a->kind], a->x, a->y, a->type);
	else
		n = snprintf(s, size, "%s %u %u", action_names[a->kind], a->x, a->y);
	return n >= 0 && (size_t)n < size;
}

static void
byte_pack(char *s, unsigned byte)
{
	s[0] = hex[(byte >> 4) & 15];
	s[1] = hex[byte & 15];
}

static int
byte_unpack(const char *s)
{
	const char *hi, *lo;

	if (!s[0] || !s[1])
		return -1;
	hi = strchr(hex, s[0]);
	lo = strchr(hex, s[1]);
	return hi && lo ? (int)((hi - hex) * 16 + (lo - hex)) : -1;
}

// encode fields explicitly to keep c struct padding out of snapshots
int
game_pack(const struct Game *g, char *s, size_t size)
{
	char board[NCELLS * CELL_BYTES * 2 + 1], stock[2 * NPIECES * 2 + 1], events[NEVENTS * EVENT_BYTES * 2 + 1];
	const struct Cell *c;
	const struct Event *e;
	unsigned values[CELL_BYTES], i, j;
	int n;

	for (i = 0; i < NCELLS; i++) {
		c = &g->cells[i];
		values[0] = c->type; values[1] = c->owner; values[2] = c->dir;
		values[3] = c->hp; values[4] = c->items; values[5] = c->energy;
		values[6] = c->done; values[7] = c->variant; values[8] = c->out;
		values[9] = c->flags; values[10] = c->resources;
		for (j = 0; j < INVENTORY; j++)
			values[11 + j] = c->inv[j];
		for (j = 0; j < LEN(values); j++)
			byte_pack(board + i * CELL_BYTES * 2 + j * 2, values[j]);
	}
	board[sizeof(board) - 1] = '\0';
	for (i = 0; i < 2 * NPIECES; i++)
		byte_pack(stock + i * 2, g->stock[i / NPIECES][i % NPIECES]);
	stock[sizeof(stock) - 1] = '\0';
	for (i = 0; i < g->n_events; i++) {
		e = &g->events[i];
		byte_pack(events + i * EVENT_BYTES * 2, e->kind);
		byte_pack(events + i * EVENT_BYTES * 2 + 2, e->from);
		byte_pack(events + i * EVENT_BYTES * 2 + 4, e->to);
		byte_pack(events + i * EVENT_BYTES * 2 + 6, e->item);
		byte_pack(events + i * EVENT_BYTES * 2 + 8, e->amount);
	}
	events[g->n_events * EVENT_BYTES * 2] = '\0';
	n = snprintf(s, size, "STATE 3 %u %u %u %u %u %u %u %u %u %u %s %s %s",
	    g->revision, g->turn, g->active, g->winner, g->flags, (unsigned)g->seed,
	    g->scrap[0], g->scrap[1], g->rotations[0], g->rotations[1],
	    stock, board, g->n_events ? events : "-");
	return n >= 0 && (size_t)n < size;
}

int
game_unpack(struct Game *g, const char *s)
{
	struct Game temp = { 0 };
	struct Cell *c;
	char buf[STATE_SIZE], *v[15];
	unsigned a[11], b[CELL_BYTES], i, j, n, limit;
	int value;
	static const unsigned limits[] = { 3, 99999999, 999999, 2, 2, GODMODE,
	    UINT32_MAX, 9999, 9999, 2, 2 };

	if (strlcpy(buf, s, sizeof(buf)) >= sizeof(buf))
		return 0;
	n = split(buf, v, LEN(v));
	if (n != LEN(v) || strcmp(v[0], "STATE"))
		return 0;
	for (i = 0; i < LEN(a); i++)
		if (!parse_uint(v[i + 1], limits[i], &a[i]))
			return 0;
	if (a[0] != 3 || !a[2] || !a[3] || strlen(v[12]) != 2 * NPIECES * 2 ||
	    strlen(v[13]) != NCELLS * CELL_BYTES * 2)
		return 0;
	temp.revision = a[1]; temp.turn = a[2]; temp.active = a[3]; temp.winner = a[4];
	temp.flags = a[5]; temp.seed = a[6]; temp.scrap[0] = a[7]; temp.scrap[1] = a[8];
	temp.rotations[0] = a[9]; temp.rotations[1] = a[10];
	for (i = 0; i < 2 * NPIECES; i++) {
		value = byte_unpack(v[12] + i * 2);
		if (value < 0)
			return 0;
		temp.stock[i / NPIECES][i % NPIECES] = (unsigned char)value;
	}
	for (i = 0; i < NCELLS; i++) {
		for (j = 0; j < LEN(b); j++) {
			value = byte_unpack(v[13] + i * CELL_BYTES * 2 + j * 2);
			if (value < 0)
				return 0;
			b[j] = (unsigned)value;
		}
		c = &temp.cells[i];
		*c = (struct Cell){ (unsigned char)b[0], (unsigned char)b[1], (unsigned char)b[2],
		    (unsigned char)b[3], (unsigned char)b[4], (unsigned char)b[5], (unsigned char)b[6],
		    (unsigned char)b[7], (unsigned char)b[8], (unsigned char)b[9], (unsigned char)b[10], { 0 } };
		if (c->type >= NPIECES || c->owner > 2 || c->dir > WEST || c->done > 1 ||
		    c->variant > 7 || c->out > 4 || c->flags > 7 || c->resources > 4 ||
		    c->items > game_capacity(c->type))
			return 0;
		if (c->type && !(c->type >= TREE && c->type <= GOLD_ROCK) && !c->owner)
			return 0;
		for (j = 0; j < INVENTORY; j++) {
			c->inv[j] = (unsigned char)b[11 + j];
			if (c->inv[j] >= NITEMS || (j < c->items && !c->inv[j]) ||
			    (j >= c->items && c->inv[j]))
				return 0;
		}
	}
	if (strcmp(v[14], "-")) {
		n = (unsigned)strlen(v[14]);
		if (n % (EVENT_BYTES * 2) || n > NEVENTS * EVENT_BYTES * 2)
			return 0;
		temp.n_events = n / (EVENT_BYTES * 2);
		for (i = 0; i < temp.n_events; i++) {
			for (j = 0; j < EVENT_BYTES; j++) {
				value = byte_unpack(v[14] + i * EVENT_BYTES * 2 + j * 2);
				if (value < 0)
					return 0;
				b[j] = (unsigned)value;
			}
			limit = b[0] == EV_BUILD ? NPIECES :
			    b[0] == EV_SHOT || b[0] == EV_TURN ? 3 : NITEMS;
			if (b[0] > EV_ROTATE || b[1] >= NCELLS || b[2] >= NCELLS || b[3] >= limit)
				return 0;
			temp.events[i] = (struct Event){ (unsigned char)b[0], (unsigned char)b[1],
			    (unsigned char)b[2], (unsigned char)b[3], (unsigned char)b[4] };
		}
	}
	if (temp.cells[60].type != BASE || temp.cells[59].type != BASE ||
	    temp.cells[3].type != BASE || temp.cells[4].type != BASE ||
	    temp.cells[60].owner != 1 || temp.cells[59].owner != 1 ||
	    temp.cells[3].owner != 2 || temp.cells[4].owner != 2)
		return 0;
	// a malformed snapshot must not partially replace the live game
	*g = temp;
	return 1;
}
