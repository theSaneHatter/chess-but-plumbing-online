#include "app.h"
#include "util.h"

#include <errno.h>
#include <stdio.h>
#include <string.h>
#include <time.h>

unsigned
view_player(void)
{
	return app.online && app.player ? app.player : app.game.active;
}

void
notice(const char *s)
{
	strlcpy(app.message, s, sizeof(app.message));
	app.notice_until = app.now + 4;
}

void
change_screen(int screen)
{
	if (screen == MULTI && app.screen != MULTI)
		focus_field(0, app.host);
	if (!app.options.motion) {
		app.screen = screen;
		app.destination = -1;
		app.transition = 0;
		return;
	}
	app.destination = screen;
	app.transition = 0.001;
}

void
clear_sequence(void)
{
	app.sequence_count = app.play_pos = 0;
	app.playing = app.autoplay = app.sequence_pending = 0;
}

static int
tutorial_complete(void)
{
	const struct Cell *c;
	unsigned i, item;

	if (app.lesson == 1)
		return app.game.cells[44].type == CHIPPER && app.game.cells[44].energy > 0;
	if (app.lesson == 3)
		return app.game.cells[20].type == EMPTY;
	if (app.lesson != 0 && app.lesson != 2)
		return 0;
	c = &app.game.cells[45];
	item = app.lesson == 0 ? WOOD : STONE;
	for (i = 0; i < c->items; i++)
		if (c->inv[i] == item)
			return 1;
	return 0;
}

void
start_local(int lesson)
{
	net_close(&app.peer);
	app.online = app.pending = app.acknowledged = 0;
	app.ready = app.has_game = 1;
	app.player = app.room = 0;
	app.lesson = lesson;
	app.lesson_done = 0;
	app.tip = 0;
	app.tool = INSPECT_TOOL;
	app.tab = STOCK_TAB;
	app.selected = app.hover = -1;
	app.dir = NORTH;
	app.variant = app.page = 0;
	app.shop_info = 0;
	app.build = PIPE;
	clear_sequence();
	memset(&app.fx, 0, sizeof(app.fx));
	if (lesson >= 0)
		game_tutorial(&app.game, (unsigned)lesson);
	else
		game_setup(&app.game, app.godmode ? GODMODE : 0, (uint32_t)time(NULL));
	strlcpy(app.players[0], app.options.username, sizeof(app.players[0]));
	strlcpy(app.players[1], "Player 2", sizeof(app.players[1]));
	notice(lesson >= 0 ? "Click the tip bar at the bottom to advance the lesson." :
	    "Three pipes and a generator are in inventory. Buy other pieces in the shop.");
	change_screen(PLAY);
}

void
leave_match(int target)
{
	net_close(&app.peer);
	app.online = app.ready = app.pending = app.has_game = 0;
	app.lesson = -1;
	app.lesson_done = app.chat_open = 0;
	app.shop_info = 0;
	clear_sequence();
	change_screen(target);
}

static void
accepted(const struct Game *next)
{
	unsigned old, i, sound;

	old = app.game.active;
	// waiting snapshots can repeat; avoid replaying their effects
	if (!app.got_state || next->revision != app.game.revision) {
		if (app.options.motion)
			fx_events(&app.fx, next->events, next->n_events);
		sound = UI_NSOUNDS;
		for (i = 0; i < next->n_events; i++) {
			switch (next->events[i].kind) {
			case EV_SHOT: sound = UI_SHOT; break;
			case EV_HIT: case EV_DESTROY: sound = UI_HIT; break;
			case EV_BUILD: sound = UI_BUILD; break;
			case EV_TURN: sound = UI_TURN; break;
			case EV_SELL: sound = UI_SELL; break;
			default: if (sound == UI_NSOUNDS) sound = UI_MOVE; break;
			}
		}
		ui_sound(sound);
	}
	app.game = *next;
	if (app.lesson >= 0 && tutorial_complete())
		app.lesson_done = 1;
	if (next->winner)
		app.shop_info = 0;
	app.got_state = 1;
	// acknowledgement and state must both arrive before advancing playback
	if (app.pending && app.acknowledged) {
		if (app.sequence_pending)
			app.play_pos++;
		app.pending = app.acknowledged = app.sequence_pending = 0;
	}
	if (old != next->active) {
		clear_sequence();
		app.tool = INSPECT_TOOL;
		app.selected = -1;
		app.dir = view_player() == 1 ? NORTH : SOUTH;
	}
}

void
submit(unsigned kind, int cell, unsigned value)
{
	struct Action a;
	struct Game next;
	const char *error;
	char buf[128];

	if (app.pending) {
		notice("Waiting for the server to confirm the previous action.");
		return;
	}
	if (app.online && (!app.ready || app.peer.fd == NET_INVALID)) {
		notice("Waiting for another player.");
		return;
	}
	if (cell < 0 && kind != END && kind != RESET && kind != BUY) {
		notice("Select a tile first.");
		return;
	}
	a = (struct Action){ kind, cell < 0 ? 0 : (unsigned)cell % BOARD,
	    cell < 0 ? 0 : (unsigned)cell / BOARD, value, app.dir, app.variant };
	if (app.online) {
		if (!action_pack(&a, buf, sizeof(buf)) || net_queue(&app.peer, buf) < 0) {
			notice("Could not queue the action. Return to the menu and reconnect.");
			return;
		}
		app.pending = (int)kind + 1;
		app.acknowledged = 0;
		app.wait_since = app.now;
		app.sequence_pending = app.playing && kind == STEP;
	} else {
		next = app.game;
		error = game_apply(&next, next.active, &a);
		if (error) {
			notice(error);
			app.playing = 0;
			return;
		}
		if (app.playing && kind == STEP)
			app.play_pos++;
		accepted(&next);
		if (kind == BUY)
			notice("Purchased. Select the piece in Inventory to place it.");
		else if (kind == END)
			notice("Turn passed. Unsequenced machines did not run.");
		else if (kind == OUTPUT)
			notice(value ? "Auto-output direction changed." : "Auto-output disabled.");
		else if (kind == REPACK)
			notice("Repackaging toggled. The piece returns to inventory at the next turn change.");
	}
}

static void
disconnected(const char *s)
{
	net_close(&app.peer);
	app.ready = app.pending = app.acknowledged = 0;
	clear_sequence();
	notice(s);
}

static void
receive_line(const char *line)
{
	struct Game next;
	char version[8], room[12], player[8], first[50], second[50], extra[2], decoded[161];
	unsigned v, r, p;

	if (!strcmp(line, "HELLO 3"))
		return;
	if (!strncmp(line, "WELCOME ", 8)) {
		if (sscanf(line, "WELCOME %7s %11s %7s %1s", version, room, player, extra) != 3 ||
		    !parse_uint(version, 3, &v) || v != 3 ||
		    !parse_uint(room, 999999, &r) || !r ||
		    !parse_uint(player, 2, &p) || !p) {
			disconnected("Unsupported server greeting.");
			return;
		}
		app.room = r;
		app.player = p;
		app.dir = p == 1 ? NORTH : SOUTH;
	} else if (!strncmp(line, "PLAYERS ", 8)) {
		if (sscanf(line, "PLAYERS %49s %49s %1s", first, second, extra) != 2 ||
		    !text_decode(first, app.players[0], sizeof(app.players[0])) ||
		    !text_decode(second, app.players[1], sizeof(app.players[1])))
			disconnected("Invalid player names from server.");
	} else if (!strcmp(line, "READY")) {
		app.ready = app.has_game = 1;
		app.got_state = 0;
		app.tool = INSPECT_TOOL;
		app.selected = -1;
		clear_sequence();
		memset(&app.fx, 0, sizeof(app.fx));
		if (app.screen == LOBBY || app.destination == LOBBY)
			change_screen(PLAY);
		notice("Opponent connected. A fresh match is ready.");
	} else if (!strcmp(line, "WAIT")) {
		app.ready = 0;
	} else if (!strcmp(line, "LEFT")) {
		app.ready = 0;
		app.pending = 0;
		clear_sequence();
		change_screen(LOBBY);
		notice("Opponent left. Waiting for a replacement; the next match starts fresh.");
	} else if (!strcmp(line, "OK")) {
		app.acknowledged = 1;
	} else if (!strncmp(line, "ERR ", 4)) {
		app.pending = app.acknowledged = app.sequence_pending = 0;
		app.playing = 0;
		notice(line + 4);
	} else if (!strncmp(line, "CHAT ", 5)) {
		if (line[5] < '1' || line[5] > '2' || line[6] != ' ' ||
		    !text_decode(line + 7, decoded, sizeof(decoded))) {
			disconnected("Invalid chat message from server.");
			return;
		}
		append_chat((unsigned)(line[5] - '0'), decoded);
	} else if (!strncmp(line, "STATE ", 6)) {
		if (!app.player || !game_unpack(&next, line)) {
			disconnected("Invalid state from server.");
			return;
		}
		accepted(&next);
	} else {
		disconnected("Unknown server message.");
	}
}

void
network(void)
{
	char line[STATE_SIZE];
	int n;

	if (!app.online || app.peer.fd == NET_INVALID)
		return;
	n = net_poll(app.peer.fd, 0, 0);
	if (n < 0) {
		if (errno != EINTR && errno != EAGAIN)
			disconnected("Could not poll the server. Reconnect from the menu.");
		return;
	}
	if (n > 0) {
		if (net_read(&app.peer) < 0) {
			disconnected("Disconnected. Use the menu to connect again.");
			return;
		}
		while (app.peer.fd != NET_INVALID && (n = net_line(&app.peer, line, sizeof(line))) > 0)
			receive_line(line);
		if (n < 0) {
			disconnected("Server message is too long.");
			return;
		}
	}
	if (app.peer.fd != NET_INVALID && net_flush(&app.peer) < 0)
		disconnected("Could not send to the server. Reconnect from the menu.");
}

void
connect_match(const char *mode)
{
	char encoded[50], buf[128];
	unsigned port, code;
	Socket fd;

	if (!parse_uint(app.port, 65535, &port) || !port || !app.host[0]) {
		notice("Enter a server address and a port from 1 to 65535.");
		return;
	}
	code = 0;
	if (!text_encode(app.options.username, encoded, sizeof(encoded)) || !app.options.username[0]) {
		notice("Use a username of up to 24 printable ASCII characters.");
		return;
	}
	if (!strcmp(mode, "ROOM") && (!parse_uint(app.code, 999999, &code) || !code)) {
		notice("Enter the private room code.");
		return;
	}
	fd = net_connect(app.host, app.port);
	if (fd == NET_INVALID) {
		notice("Cannot connect to the server. Check its address and whether it is running.");
		return;
	}
	net_close(&app.peer);
	net_init(&app.peer, fd);
	app.online = 1;
	app.ready = app.has_game = app.got_state = app.pending = app.player = app.room = 0;
	app.lesson = -1;
	app.lesson_done = 0;
	app.n_chats = 0;
	app.chat_open = 0;
	clear_sequence();
	snprintf(buf, sizeof(buf), "JOIN %s %u %s", mode, code, encoded);
	if (net_queue(&app.peer, buf) < 0) {
		disconnected("Could not send the room request.");
		return;
	}
	app.wait_since = app.now;
	notice("Waiting for another player. Cancel returns to the network menu.");
	change_screen(LOBBY);
}

void
queue_cell(unsigned i)
{
	const struct Cell *c;
	unsigned k;

	c = &app.game.cells[i];
	if (c->owner != view_player() || c->owner != app.game.active || !game_sequences(c->type) || c->done) {
		notice("Queue one of your unsequenced machines.");
		return;
	}
	if (app.sequence_count == NCELLS) {
		notice("The sequence queue is full.");
		return;
	}
	for (k = 0; k < app.sequence_count; k++)
		if (app.sequence[k] == i) {
			notice("That machine is already in this queue.");
			return;
		}
	app.sequence[app.sequence_count++] = i;
}

void
run_sequence(void)
{
	if (!app.sequence_count) {
		notice("Press Z, then click machines in the order you want them to run.");
		return;
	}
	app.playing = 1;
	app.play_pos = 0;
	app.autoplay = (int)app.options.automatic;
	app.next_step = app.now;
	notice("Click or press Space to advance. A toggles automatic playback.");
}

void
advance_sequence(void)
{
	static const double delays[] = { 1.1, 0.7, 0.35 };

	if (app.playing && !app.pending && !fx_busy(&app.fx) && app.play_pos < app.sequence_count) {
		submit(STEP, (int)app.sequence[app.play_pos], 0);
		app.next_step = app.now + delays[app.options.speed];
	}
}

void
update(float dt)
{
	static const float speeds[] = { 0.65f, 1, 1.8f };

	fx_update(&app.fx, dt * speeds[app.options.speed]);
	if (app.screen == VIDEO_CONFIRM && app.video_deadline > 0 && app.now >= app.video_deadline) {
		app.video_deadline = 0;
		app.options = app.previous;
		ui_configure(&app.options);
		app.draft = app.options;
		change_screen(OPTIONS);
		notice("Display changes reverted.");
	}
	if (app.transition > 0) {
		app.transition += dt;
		if (app.transition >= 0.22 && app.destination >= 0) {
			app.screen = app.destination;
			app.destination = -1;
		}
		if (app.transition >= 0.44)
			app.transition = 0;
	}
	if (app.playing && !app.pending && !fx_busy(&app.fx)) {
		if (app.play_pos >= app.sequence_count) {
			clear_sequence();
			app.tool = INSPECT_TOOL;
			notice("Sequence complete. Inspect or activate your machines, or end the turn.");
		} else if (app.autoplay && app.now >= app.next_step && app.screen == PLAY && !app.chat_open && !app.shop_info) {
			advance_sequence();
		}
	}
}