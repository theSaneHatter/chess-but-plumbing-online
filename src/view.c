#include "app.h"
#include "util.h"

#include <math.h>
#include <stdio.h>

static void
vector(unsigned dir, float rotation, int length, int *x, int *y)
{
	float angle;

	angle = ((float)dir - 1) * 1.5707963f + rotation;
	*x = (int)(cosf(angle) * length);
	*y = (int)(sinf(angle) * length);
}

static void
arrow(int x, int y, unsigned dir, float rotation, unsigned color)
{
	int ex;
	int ey;
	int px;
	int py;
	int backx;
	int backy;

	vector(dir, rotation, 24, &ex, &ey);
	vector((dir + 1) % 4, rotation, 6, &px, &py);
	vector(dir, rotation, 8, &backx, &backy);
	ui_line(x + ex, y + ey, x + ex - backx + px, y + ey - backy + py, 3, color);
	ui_line(x + ex, y + ey, x + ex - backx - px, y + ey - backy - py, 3, color);
}

static void
pipe_arm(int x, int y, unsigned dir, float rotation,
    int width, unsigned color)
{
	int vx;
	int vy;

	if (rotation != 0) {
		vector(dir, rotation, TILE / 2, &vx, &vy);
		ui_line(x, y, x + vx, y + vy, width, color);
	} else if (dir == NORTH) {
		ui_rect(x - width / 2, y - TILE / 2, width, TILE / 2, color);
	} else if (dir == EAST) {
		ui_rect(x, y - width / 2, TILE / 2, width, color);
	} else if (dir == SOUTH) {
		ui_rect(x - width / 2, y, width, TILE / 2, color);
	} else {
		ui_rect(x - TILE / 2, y - width / 2, TILE / 2, width, color);
	}
}

static void
piece_icon(const struct Cell *c, int x, int y, int ghost,
    float rotation)
{
	unsigned color;
	unsigned mask;
	unsigned dir;
	unsigned layer;
	int n;
	int vx;
	int vy;
	int out;
	int r;
	float pulse;
	char buf[12];

	color = ghost ? MUTED : player_color(c->owner);
	pulse = app.options.motion ? (float)sin(app.now * 3 + x * 0.01) * 0.5f + 0.5f : 0.5f;
	switch (c->type) {
	case PIPE:
		mask = game_inputs(c);
		out = game_output(c);
		for (layer = 0; layer < 2; layer++) {
			n = layer ? 12 : 24;
			ui_rect(x - n / 2, y - n / 2, n, n, layer ? color : BG);
			for (dir = 0; dir < 4; dir++)
				if ((mask & (1u << dir)) || (int)dir == out)
					pipe_arm(x, y, dir, rotation, n, layer ? color : BG);
		}
		for (dir = 0; dir < 4; dir++) {
			if (mask & (1u << dir)) {
				vector(dir, rotation, 20, &vx, &vy);
				ui_circle(x + vx, y + vy, 3, GOLD_COLOR);
			}
		}
		if (out >= 0)
			arrow(x, y, (unsigned)out, rotation, 0xf4f3e2);
		break;
	case GENERATOR:
		ui_rect(x - 21, y - 20, 42, 40, color);
		ui_rect(x - 17, y - 16, 34, 32, SURFACE);
		ui_circle(x, y, 8 + (int)(pulse * 3), fx_blend(SURFACE, GOLD_COLOR, 0.15f + pulse * 0.15f));
		ui_line(x + 3, y - 12, x - 6, y + 1, 4, GOLD_COLOR);
		ui_line(x - 6, y + 1, x + 6, y - 1, 4, GOLD_COLOR);
		ui_line(x + 6, y - 1, x - 3, y + 12, 4, GOLD_COLOR);
		break;
	case CHEST:
		ui_rect(x - 22, y - 16, 44, 32, color);
		ui_rect(x - 18, y - 12, 36, 24, SURFACE);
		ui_line(x - 19, y - 3, x + 19, y - 3, 3, color);
		ui_rect(x - 3, y - 6, 6, 11, GOLD_COLOR);
		break;
	case HARVESTER:
		ui_rect(x - 22, y - 21, 44, 42, 0x954b30);
		for (n = 0; n < 8; n++) {
			vector((unsigned)(n % 4), (float)((app.options.motion ? app.now * 0.5 : 0) + n / 4 * 0.78), 16, &vx, &vy);
			ui_line(x, y, x + vx, y + vy, 5, color);
		}
		ui_circle(x, y, 7, SURFACE);
		arrow(x, y, c->dir, rotation, color);
		break;
	case CHIPPER:
		ui_circle(x, y, 21, BG);
		ui_circle(x, y, 17, color);
		ui_circle(x, y, 10, SURFACE);
		vector(c->dir, rotation, 24, &vx, &vy);
		ui_line(x, y, x + vx, y + vy, 11, color);
		arrow(x, y, c->dir, rotation, INK);
		break;
	case BASE:
		ui_rect(x - 24, y - 20, 48, 40, color);
		ui_rect(x - 20, y - 16, 40, 32, BG);
		ui_rect(x - 14, y - 9, 28, 4, color);
		ui_rect(x - 14, y + 1, 28, 4, color);
		ui_rect(x - 14, y + 11, 28, 3, color);
		break;
	case TREE:
		ui_rect(x - 4, y - 1, 8, 25, 0x6e4327);
		ui_circle(x, y - 9, 19, 0x467641);
		ui_circle(x - 5, y - 13, 10, 0x72a45a);
		break;
	case ROCK:
	case GOLD_ROCK:
		color = c->type == ROCK ? 0x9d9eaa : 0xc49b38;
		ui_circle(x - 9, y + 4, 14, color);
		ui_circle(x + 5, y, 18, color);
		ui_line(x - 2, y - 9, x + 6, y - 11, 3, fx_blend(color, 0xffffff, 0.5f));
		break;
	default:
		return;
	}
	if (ghost)
		return;
	for (n = 0; n < MIN(c->hp, 8); n++)
		ui_circle(x - 25 + n * 7, y - 27, 2, player_color(c->owner));
	for (n = 0; n < c->items; n++)
		ui_circle(x - 25 + n * 7, y + 25, 3, fx_item_color(c->inv[n]));
	if (c->done)
		ui_rect(x + 24, y - 29, 5, 5, MUTED);
	if (c->energy) {
		snprintf(buf, sizeof(buf), "%uE", c->energy);
		ui_text(x + 3, y + 19, 14, GOLD_COLOR, buf);
	}
	if (c->out) {
		vector(c->out - 1, 0, 26, &vx, &vy);
		ui_circle(x + vx, y + vy, 3, 0xf3e3a2);
	}
	if (c->flags & REPACKING) {
		r = 25 + (int)(pulse * 4);
		outline(x - r, y - r, r * 2, r * 2, GOLD_COLOR);
	}
}

void
background(int menu)
{
	double a;
	double radius;
	double now;
	int x;
	int y;
	unsigned i;

	now = app.options.motion ? app.now : 0;
	if (menu) {
		ui_rect(0, 0, WIDTH, HEIGHT, MENU_BG);
		a = now * 0.15;
		radius = 330 + sin(now * 0.2) * 110;
		ui_circle(520 + (int)(cos(a) * radius), 380 + (int)(sin(a) * radius), (int)radius, 0x080f1d);
		ui_circle(520 - (int)(cos(a) * radius), 380 - (int)(sin(a) * radius), (int)radius, 0x080f1d);
	}
	for (i = 0; i < 16; i++) {
		x = (int)fmod(1100 + i * 83 - now * (8 + i % 4), 1100) - 30;
		y = 90 + (int)(i * 47 % 640) + (int)(sin(now * 0.3 + i) * 20);
		ui_circle(x, y, 2 + (int)(i % 3), menu ? 0x273c60 : 0x263348);
	}
}

static void
board(void)
{
	const struct Cell *c;
	struct Cell ghost = { 0 };
	char buf[128];
	unsigned i;
	unsigned k;
	unsigned color;
	unsigned actor;
	int x;
	int y;
	int pop;
	float rotation;

	actor = view_player();
	ui_rect(BX - 3, BY - 3, BOARD * TILE + 6, BOARD * TILE + 6, 0x725e50);
	// paint every tile before the pieces so neighboring pipe arms stay visible
	for (i = 0; i < NCELLS; i++) {
		x = BX + (int)(i % BOARD) * TILE;
		y = BY + (int)(i / BOARD) * TILE;
		color = (i + i / BOARD) % 2 ? 0x634831 : 0xb59b76;
		ui_rect(x, y, TILE, TILE, color);
		ui_line(x, y, x + TILE, y, 1, fx_blend(color, 0x171f2b, 0.16f));
		ui_line(x, y, x, y + TILE, 1, fx_blend(color, 0x171f2b, 0.16f));
	}
	for (i = 0; i < NCELLS; i++) {
		x = BX + (int)(i % BOARD) * TILE;
		y = BY + (int)(i / BOARD) * TILE;
		c = &app.game.cells[i];
		if (c->type) {
			pop = c->type == PIPE ? 0 : (int)(app.fx.pop[i] * app.fx.pop[i] * 16);
			rotation = -1.5707963f * app.fx.rotation[i] * app.fx.rotation[i];
			piece_icon(c, x + TILE / 2, y + TILE / 2 - pop, 0, rotation);
		}
	}
	for (i = 0; i < NCELLS; i++) {
		x = BX + (int)(i % BOARD) * TILE;
		y = BY + (int)(i / BOARD) * TILE;
		color = (i + i / BOARD) % 2 ? 0x634831 : 0xb59b76;
		c = &app.game.cells[i];
		if (app.fx.pulse[i] > 0) {
			k = 3 + (unsigned)((1 - app.fx.pulse[i]) * 12);
			outline(x + (int)k, y + (int)k, TILE - (int)k * 2, TILE - (int)k * 2,
			    fx_blend(color, GOLD_COLOR, app.fx.pulse[i]));
		}
		if (app.tool == SEQUENCE_TOOL && c->owner == actor && game_sequences(c->type) && !c->done)
			outline(x + 6, y + 6, TILE - 12, TILE - 12,
			    fx_blend(0x58785b, 0xa5ef9a, app.options.motion ? (float)(sin(app.now * 4) * 0.5 + 0.5) : 0.5f));
		if ((int)i == app.selected)
			outline(x + 2, y + 2, TILE - 4, TILE - 4, GOLD_COLOR);
		if ((int)i == app.hover && !app.playing) {
			outline(x + 1, y + 1, TILE - 2, TILE - 2, INK);
			if (app.tool == PLACE_TOOL && !c->type) {
				ghost.type = (unsigned char)app.build;
				ghost.dir = (unsigned char)app.dir;
				ghost.owner = (unsigned char)actor;
				ghost.variant = (unsigned char)app.variant;
				piece_icon(&ghost, x + TILE / 2, y + TILE / 2, 1, 0);
			}
		}
	}
	for (i = 0; i < BOARD; i++) {
		snprintf(buf, sizeof(buf), "%c", 'A' + (int)i);
		ui_text(BX + (int)i * TILE + 30, BY - 23, 14, MUTED, buf);
		snprintf(buf, sizeof(buf), "%u", BOARD - i);
		ui_text(BX - 23, BY + (int)i * TILE + 28, 14, MUTED, buf);
	}
	for (k = app.play_pos; k < app.sequence_count; k++) {
		i = app.sequence[k];
		x = BX + (int)(i % BOARD) * TILE;
		y = BY + (int)(i / BOARD) * TILE;
		ui_rect(x + 3, y + 3, 24, 20, BG);
		snprintf(buf, sizeof(buf), "%u", k + 1);
		ui_text(x + 6, y + 4, 14, GOLD_COLOR, buf);
	}
	fx_draw(&app.fx, BX, BY, TILE);
	i = (unsigned)(app.hover >= 0 ? app.hover : app.selected >= 0 ? app.selected : 0);
	c = &app.game.cells[i];
	if (app.tool == PLACE_TOOL) {
		snprintf(buf, sizeof(buf), "%s / %s / tile cost %d / %c%u%s", pieces[app.build].name,
		    directions[app.dir], game_cost(actor, app.build, i / BOARD),
		    'A' + (int)i % BOARD, BOARD - i / BOARD,
		    game_banned(actor, app.build, i % BOARD, i / BOARD) ? " / blocked" : "");
	} else if (c->type) {
		snprintf(buf, sizeof(buf), "%c%u  %s / %u HP / %u items / %u stored",
		    'A' + (int)i % BOARD, BOARD - i / BOARD, pieces[c->type].name, c->hp, c->items, c->energy);
	} else {
		strlcpy(buf, "Dot colors identify resources. Small dots: HP. Square: sequenced.", sizeof(buf));
	}
	if (!app.playing)
		ui_text(BX, 684, 14, MUTED, buf);
}

static void
inspector(const struct Input *in)
{
	const struct Cell *c;
	char buf[128];
	unsigned i;

	if (app.selected < 0) {
		paragraph_lines(PANEL, 242, PW, 5, "Select a piece on the board to inspect health, inventory, energy and configuration.", MUTED);
		return;
	}
	c = &app.game.cells[app.selected];
	ui_text(PANEL, 238, 20, player_color(c->owner), pieces[c->type].name);
	paragraph_lines(PANEL, 268, PW, 2, descriptions[c->type], MUTED);
	button(in, PANEL + PW - 64, 232, 64, 28, "?", 0);
	snprintf(buf, sizeof(buf), "HP %u   stored %u   items %u/%d", c->hp, c->energy, c->items, game_capacity(c->type));
	text_fit(PANEL, 315, 14, PW, INK, buf);
	for (i = 0; i < c->items; i++) {
		ui_rect(PANEL + (int)i * 58, 342, 54, 47, SURFACE);
		ui_circle(PANEL + (int)i * 58 + 26, 355, 6, fx_item_color(c->inv[i]));
		if (c->type == BASE)
			snprintf(buf, sizeof(buf), "%us", game_sale(c->inv[i]));
		else
			strlcpy(buf, item_names[c->inv[i]], 5);
		text_fit(PANEL + (int)i * 58 + 4, 369, 14, 46, MUTED, buf);
	}
	if (c->resources) {
		snprintf(buf, sizeof(buf), "Resources remaining: %u", c->resources);
		ui_text(PANEL, 354, 14, GOLD_COLOR, buf);
	}
	if (app.tool == REMOVE_TOOL) {
		button(in, PANEL, REPACK_Y, PW, INSPECT_ACTION_H, c->flags & REPACKING ? "R  Cancel repackaging" : "R  Repackage next turn", c->flags & REPACKING);
		button(in, PANEL, INSPECT_ACTION_Y, PW, INSPECT_ACTION_H, "Demolish / no refund", 0);
	} else if (c->type == GENERATOR || c->type == HARVESTER) {
		snprintf(buf, sizeof(buf), "O  Auto-output: %s", c->out ? directions[c->out - 1] : "off");
		button(in, PANEL, INSPECT_ACTION_Y, PW, INSPECT_ACTION_H, buf, c->out > 0);
	} else if (c->type == PIPE) {
		snprintf(buf, sizeof(buf), "T  %s", pipe_names[c->variant]);
		button(in, PANEL, INSPECT_ACTION_Y, PW, INSPECT_ACTION_H, buf, 0);
	}
}

static void
sidebar(const struct Input *in)
{
	char buf[128];
	unsigned list[NPIECES];
	unsigned count;
	unsigned i;
	unsigned type;
	unsigned row;
	unsigned actor;
	const char *mode;

	actor = view_player();
	ui_rect(PANEL, 112, PW, 62, SURFACE);
	ui_rect(PANEL, 112, 4, 62, player_color(app.game.active));
	if (app.lesson_done)
		strlcpy(buf, "Tutorial complete", sizeof(buf));
	else if (app.online && app.peer.fd == NET_INVALID)
		strlcpy(buf, "DISCONNECTED", sizeof(buf));
	else if (app.online && !app.ready)
		strlcpy(buf, "WAITING FOR OPPONENT", sizeof(buf));
	else
		snprintf(buf, sizeof(buf), "PLAYER %u TO MOVE", app.game.active);
	text_fit(PANEL + 16, 120, 20, PW - 32, player_color(app.game.active), buf);
	snprintf(buf, sizeof(buf), "Round %u / %u rotations / %u queued", app.game.turn,
	    app.game.rotations[actor - 1], app.sequence_count);
	text_fit(PANEL + 16, 150, 14, PW - 32, MUTED, buf);
	button(in, PANEL, 192, 112, 30, "C  Place", app.tab == STOCK_TAB);
	button(in, PANEL + 120, 192, 112, 30, "S  Shop", app.tab == SHOP_TAB);
	button(in, PANEL + 240, 192, 112, 30, "I  Scan", app.tab == SCAN_TAB);
	if (app.tab == SCAN_TAB) {
		inspector(in);
	} else {
		count = shop_list(list);
		if (app.page * 5 >= count)
			app.page = 0;
		for (row = 0; row < 5 && app.page * 5 + row < count; row++) {
			i = app.page * 5 + row;
			type = list[i];
			if (app.tab == SHOP_TAB)
				snprintf(buf, sizeof(buf), "%-16s %3u scrap", pieces[type].name, pieces[type].cost);
			else
				snprintf(buf, sizeof(buf), "%-16s x%u", pieces[type].name, app.game.stock[actor - 1][type]);
			button(in, PANEL, 238 + (int)row * 36, app.tab == SHOP_TAB ? PW - 72 : PW, 31, buf, app.build == type);
			if (app.tab == SHOP_TAB)
				button(in, PANEL + PW - 64, 238 + (int)row * 36, 64, 31, "Info", 0);
		}
		if (app.tab == SHOP_TAB)
			button(in, PANEL, 426, PW - 74, 30, "Enter  Buy selected", 0);
		else {
			snprintf(buf, sizeof(buf), "T  %s / R rotate", app.build == PIPE ? pipe_names[app.variant] : directions[app.dir]);
			button(in, PANEL, 426, PW - 74, 30, buf, 0);
		}
		button(in, PANEL + PW - 64, 426, 64, 30, ">", 0);
	}
	button(in, PANEL, 474, 170, 34, "Z  Sequence", app.tool == SEQUENCE_TOOL);
	button(in, PANEL + 182, 474, 170, 34, "F  Activate", app.tool == FIRE_TOOL);
	button(in, PANEL, 518, 170, 34, "A  Rotate", app.tool == ROTATE_TOOL);
	button(in, PANEL + 182, 518, 170, 34, "X  Remove", app.tool == REMOVE_TOOL);
	button(in, PANEL, 562, 170, 34, "Run sequence", app.playing);
	button(in, PANEL + 182, 562, 170, 34, "U  Undo", 0);
	button(in, PANEL, 606, 170, 38, "K  Clear", 0);
	button(in, PANEL + 182, 606, 170, 38, "End turn", 0);
	if (app.lesson_done) {
		button(in, PANEL, LESSON_FINISH_Y, PW, LESSON_FINISH_H, "Finish tutorial", 1);
	} else {
		mode = app.tool == PLACE_TOOL ? "PLACE" : app.tool == SEQUENCE_TOOL ? "SEQUENCE" :
		    app.tool == FIRE_TOOL ? "ACTIVATE" : app.tool == ROTATE_TOOL ? "ROTATE" :
		    app.tool == REMOVE_TOOL ? "REMOVE" : "INSPECT";
		snprintf(buf, sizeof(buf), "%s / Q cancel / ; chat", mode);
		ui_text(PANEL, 656, 14, GOLD_COLOR, buf);
		ui_text(PANEL, 679, 14, MUTED, "End turn does not run machines.");
	}
}

static void
game_view(const struct Input *in)
{
	char buf[160];
	unsigned i;

	background(0);
	ui_text(40, 25, 28, INK, "Chess But Plumbing");
	if (app.lesson >= 0)
		snprintf(buf, sizeof(buf), "Tutorial / %s", lessons[app.lesson].name);
	else if (app.game.flags & GODMODE)
		strlcpy(buf, "Godmode / local play", sizeof(buf));
	else
		snprintf(buf, sizeof(buf), "%s / build, route, attack", base_pack.name);
	ui_text(40, 61, 14, PURPLE, buf);
	button(in, 462, 24, 138, 30, "M  Menu", 0);
	for (i = 0; i < 2; i++) {
		snprintf(buf, sizeof(buf), "P%u %s", i + 1, app.players[i][0] ? app.players[i] : "Waiting...");
		text_fit(PANEL, 22 + (int)i * 26, 14, 216, player_color(i + 1), buf);
		snprintf(buf, sizeof(buf), "%4us %uHP", app.game.scrap[i], app.game.cells[i ? 3 : 60].hp);
		text_fit(PANEL + 228, 22 + (int)i * 26, 14, PW - 228, player_color(i + 1), buf);
	}
	if (app.online)
		snprintf(buf, sizeof(buf), "TCP / room %u / you are player %u", app.room, app.player);
	else
		strlcpy(buf, "Two players / one screen", sizeof(buf));
	ui_text(PANEL, 78, 14, MUTED, buf);
	board();
	sidebar(in);
	ui_line(40, 709, 1000, 709, 1, EDGE);
	if (app.lesson >= 0) {
		snprintf(buf, sizeof(buf), "%d/%u  %s", app.tip + 1, lessons[app.lesson].n_tips, lessons[app.lesson].tips[app.tip]);
		text_fit(40, 718, 14, WIDTH - 80, GOLD_COLOR, buf);
		snprintf(buf, sizeof(buf), "%.102s", app.now < app.notice_until ? app.message :
		    "Click this bar for the next tip. M opens the tutorial menu.");
		text_fit(40, 742, 14, WIDTH - 80, MUTED, buf);
	} else {
		paragraph_lines(40, 718, WIDTH - 80, 2, app.message, GOLD_COLOR);
	}
	if (app.playing) {
		ui_rect(BX, 678, BOARD * TILE, 26, SURFACE);
		snprintf(buf, sizeof(buf), "Sequence %u/%u %s", MIN(app.play_pos + 1, app.sequence_count),
		    app.sequence_count, app.autoplay ? "/ automatic" : "/ click to advance");
		text_fit(BX + 10, 683, 14, 238, GOLD_COLOR, buf);
		text_fit(BX + 260, 684, 12, BOARD * TILE - 270, MUTED, "Space: next  A: automatic  Q: stop");
	}
	if (app.fx.turn > 0) {
		snprintf(buf, sizeof(buf), "PLAYER %u", app.game.active);
		ui_rect(208, 320, 224, 55, SURFACE);
		ui_text(228, 335, 24, player_color(app.game.active), buf);
	}
	if (app.game.winner) {
		ui_rect(240, 260, 560, 270, BG);
		outline(240, 260, 560, 270, GOLD_COLOR);
		snprintf(buf, sizeof(buf), "PLAYER %u WINS", app.game.winner);
		ui_text(290, 300, 28, player_color(app.game.winner), buf);
		ui_text(290, 348, 14, MUTED, "The opposing base has been destroyed.");
		button(in, 290, 398, 460, 44, "N  Rematch", 1);
		button(in, 290, 456, 460, 44, "Return to main menu", 0);
	}
}

static void
shop_info_view(const struct Input *in)
{
	struct Cell preview = { 0 };
	char buf[128];
	unsigned type;
	unsigned actor;

	type = app.shop_info;
	actor = view_player();
	preview.type = (unsigned char)type;
	preview.owner = (unsigned char)actor;
	preview.hp = (unsigned char)game_health(type);
	ui_rect(INFO_X, INFO_Y, INFO_W, INFO_H, BG);
	outline(INFO_X, INFO_Y, INFO_W, INFO_H, GOLD_COLOR);
	piece_icon(&preview, INFO_X + 60, INFO_Y + 78, 0, 0);
	text_fit(INFO_X + 128, INFO_Y + 34, 24, INFO_W - 160, GOLD_COLOR, pieces[type].name);
	snprintf(buf, sizeof(buf), "health %u / inventory space %d", game_health(type), game_capacity(type));
	ui_text(INFO_X + 128, INFO_Y + 76, 14, INK, buf);
	snprintf(buf, sizeof(buf), "cost %u scrap / owned %u / available %u", pieces[type].cost,
	    app.game.stock[actor - 1][type], app.game.scrap[actor - 1]);
	ui_text(INFO_X + 128, INFO_Y + 102, 14, MUTED, buf);
	paragraph_lines(INFO_X + 32, INFO_Y + 146, INFO_W - 64, 8, descriptions[type], INK);
	button(in, INFO_BUY_X, INFO_BUTTON_Y, INFO_BUTTON_W, INFO_BUTTON_H, "Buy",
	    actor == app.game.active && !app.pending && app.game.scrap[actor - 1] >= pieces[type].cost);
	button(in, INFO_BACK_X, INFO_BUTTON_Y, INFO_BUTTON_W, INFO_BUTTON_H, "Back", 0);
	if (app.now < app.notice_until)
		paragraph_lines(INFO_X, INFO_Y + INFO_H + 22, INFO_W, 3, app.message, GOLD_COLOR);
}

void
draw(const struct Input *in)
{
	float p;
	float size;

	ui_begin(!app.chat_open && app.screen != PLAY ? MENU_BG : 0x080d17);
	ui_rect(0, 0, WIDTH, HEIGHT, BG);
	if (app.chat_open)
		chat_view();
	else if (app.screen == PLAY && app.shop_info)
		shop_info_view(in);
	else if (app.screen == PLAY)
		game_view(in);
	else
		menu_view(in);
	if (app.transition > 0) {
		p = (float)(app.transition / 0.44);
		size = p < 0.5f ? p * 2 : (1 - p) * 2;
		ui_circle(WIDTH / 2, HEIGHT / 2, (int)(size * 720), 0x080d17);
	}
	ui_end();
}
