#include "app.h"
#include "util.h"

#include <math.h>
#include <stdio.h>
#include <string.h>

struct MenuEntry {
	int x, y, w, h, target, primary;
	const char *label;
};

static const struct MenuEntry main_buttons[] = {
	{ 304, 240, 432, 60, SINGLE, 1, "Play Singleplayer" },
	{ 304, 324, 432, 60, MULTI, 1, "Play Multiplayer" },
	{ 304, 408, 432, 52, PLAY, 0, "Continue match" },
	{ 48, 658, 220, 38, RENAME, 0, "Change Username" },
	{ 286, 658, 176, 38, HELP, 0, "How to play" },
	{ 750, 658, 144, 38, OPTIONS, 0, "Options" },
	{ 908, 658, 84, 38, -1, 0, "Quit" }
};

void
show_help(int piece, int from)
{
	app.help_piece = piece;
	app.help_return = from;
	change_screen(HELP);
}

static void
save_options(void)
{
	if (options_save(&app.options, app.config_path))
		notice("Options saved.");
	else
		notice("Options applied for this session. Could not save the settings file.");
}

static void
open_options(int from)
{
	app.options_return = from;
	app.draft = app.options;
	app.option_row = 0;
	change_screen(OPTIONS);
}

static void
adjust_option(unsigned row, int step)
{
	static const unsigned limits[] = { 0, 30, 60, 120, 144 };
	struct Options *o;
	unsigned i, caps;

	o = &app.draft;
	caps = ui_caps();
	switch (row) {
	case 0:
		if (caps & UI_DISPLAY)
			o->resolution = (unsigned)((int)o->resolution + NRESOLUTIONS + step) % NRESOLUTIONS;
		break;
	case 1:
		if (caps & UI_DISPLAY)
			o->fullscreen = !o->fullscreen;
		break;
	case 2:
		if (caps & UI_VSYNC)
			o->vsync = !o->vsync;
		break;
	case 3:
		for (i = 0; i < LEN(limits) && limits[i] != o->fps; i++)
			;
		o->fps = limits[((int)i + (int)LEN(limits) + step) % LEN(limits)];
		break;
	case 4:
		if (caps & UI_AUDIO)
			o->volume = (unsigned)MAX(0, MIN(100, (int)o->volume + step * 10));
		break;
	case 5: o->motion = !o->motion; break;
	case 6: o->speed = (unsigned)((int)o->speed + 3 + step) % 3; break;
	case 7: o->automatic = !o->automatic; break;
	default: break;
	}
}

static void
apply_options(void)
{
	int display_changed;

	display_changed = (ui_caps() & UI_DISPLAY) &&
	    (app.options.resolution != app.draft.resolution || app.options.fullscreen != app.draft.fullscreen);
	app.previous = app.options;
	app.options = app.draft;
	ui_configure(&app.options);
	if (!app.options.motion)
		memset(&app.fx, 0, sizeof(app.fx));
	if (display_changed) {
		app.video_deadline = app.now + 12;
		change_screen(VIDEO_CONFIRM);
	} else {
		save_options();
		change_screen(app.options_return);
	}
}

void
menu_input(const struct Input *in)
{
	const struct MenuEntry *entry;
	unsigned i;
	int key, target;

	key = in->key;
	switch (app.screen) {
	case MENU:
		target = -2;
		for (i = 0; i < LEN(main_buttons); i++) {
			entry = &main_buttons[i];
			if ((entry->target != PLAY || app.has_game) && clicked(in, entry->x, entry->y, entry->w, entry->h))
				target = entry->target;
		}
		switch (key) {
		case 's': target = SINGLE; break;
		case 'm': target = MULTI; break;
		case 't': target = TUTORIALS; break;
		case 'h': target = HELP; break;
		case 'u': target = RENAME; break;
		case 'o': target = OPTIONS; break;
		case 'c': if (app.has_game) target = PLAY; break;
		case 'q': case UI_ESC: target = -1; break;
		default: break;
		}
		if (target == RENAME) {
			strlcpy(app.editing, app.options.username, sizeof(app.editing));
			focus_field(3, app.editing);
			change_screen(RENAME);
		} else if (target == OPTIONS) {
			open_options(MENU);
		} else if (target == HELP) {
			show_help(-1, MENU);
		} else if (target == -1) {
			app.quit = 1;
		} else if (target >= 0) {
			change_screen(target);
		}
		break;
	case SINGLE:
		if (clicked(in, 290, 260, 460, 46) || key == 'n') {
			app.godmode = 0;
			change_screen(SETUP);
		}
		if (clicked(in, 290, 320, 460, 46) || key == 'g') {
			app.godmode = 1;
			change_screen(SETUP);
		}
		if (clicked(in, 290, 380, 460, 46) || key == 't')
			change_screen(TUTORIALS);
		if (clicked(in, 290, 500, 460, 46) || key == UI_ESC)
			change_screen(MENU);
		break;
	case SETUP:
		if (clicked(in, 290, 472, 460, 46) || key == UI_ENTER)
			start_local(-1);
		if (clicked(in, 290, 532, 460, 46) || key == UI_ESC)
			change_screen(SINGLE);
		break;
	case TUTORIALS:
		for (i = 0; i < LEN(lessons); i++)
			if (clicked(in, 290, 230 + (int)i * 60, 460, 46))
				start_local((int)i);
		if (clicked(in, 290, 510, 460, 46) || key == UI_ESC)
			change_screen(SINGLE);
		break;
	case MULTI:
		field_click(in, 0, 390, 202, 360, app.host);
		field_click(in, 1, 390, 252, 360, app.port);
		field_click(in, 2, 390, 302, 360, app.code);
		if (key == UI_TAB) {
			i = (unsigned)(app.field + 1) % 3;
			focus_field((int)i, i == 0 ? app.host : i == 1 ? app.port : app.code);
		} else if (app.field == 0)
			edit_text(app.host, sizeof(app.host), &app.edits[0], in, 0);
		else if (app.field == 1)
			edit_text(app.port, sizeof(app.port), &app.edits[1], in, 1);
		else
			edit_text(app.code, sizeof(app.code), &app.edits[2], in, 1);
		if (clicked(in, 290, 376, 460, 44) || key == UI_ENTER)
			connect_match("AUTO");
		if (clicked(in, 290, 432, 460, 44))
			connect_match("CREATE");
		if (clicked(in, 290, 488, 460, 44))
			connect_match("ROOM");
		if (clicked(in, 290, 560, 460, 44) || key == UI_ESC)
			change_screen(MENU);
		break;
	case LOBBY:
		if (key == ';') {
			app.chat_open = 1;
			focus_field(4, app.chat_text);
		}
		if (clicked(in, 290, 500, 460, 44) || key == UI_ESC)
			leave_match(MULTI);
		break;
	case RENAME:
		field_click(in, 3, 290, 314, 460, app.editing);
		edit_text(app.editing, sizeof(app.editing), &app.edits[3], in, 0);
		if (clicked(in, 290, 390, 460, 44) || key == UI_ENTER) {
			if (app.editing[0]) {
				strlcpy(app.options.username, app.editing, sizeof(app.options.username));
				save_options();
				change_screen(MENU);
			} else {
				notice("Enter a username.");
			}
		}
		if (clicked(in, 290, 450, 460, 44) || key == UI_ESC)
			change_screen(MENU);
		break;
	case HELP:
		if (app.help_piece < 0 && (clicked(in, 290, 542, 215, 44) || key == UI_LEFT))
			app.help_page = (app.help_page + 3) % 4;
		if (app.help_piece < 0 && (clicked(in, 535, 542, 215, 44) || key == UI_RIGHT))
			app.help_page = (app.help_page + 1) % 4;
		if (clicked(in, 290, 602, 460, 44) || key == UI_ESC)
			change_screen(app.help_return);
		break;
	case PAUSE:
		if (clicked(in, 290, 276, 460, 44) || key == UI_ESC)
			change_screen(PLAY);
		if (clicked(in, 290, 336, 460, 44)) {
			if (app.lesson >= 0)
				start_local(app.lesson);
			else if (!app.online)
				start_local(-1);
			else
				notice("A network rematch is available after the match ends.");
		}
		if (app.lesson >= 0 && clicked(in, 290, 396, 460, 44)) {
			app.has_game = 0;
			change_screen(TUTORIALS);
		}
		if (clicked(in, 290, 456, 460, 44))
			leave_match(MENU);
		if (clicked(in, 290, 516, 460, 44))
			open_options(PAUSE);
		break;
	case OPTIONS:
		if (key == UI_TAB || key == UI_DOWN)
			app.option_row = (app.option_row + 1) % 8;
		if (key == UI_UP)
			app.option_row = (app.option_row + 7) % 8;
		if (key == UI_LEFT || key == UI_RIGHT || key == ' ')
			adjust_option((unsigned)app.option_row, key == UI_LEFT ? -1 : 1);
		for (i = 0; i < 8; i++) {
			if (clicked(in, 240, 208 + (int)i * 42, 660, 34))
				app.option_row = (int)i;
			if (clicked(in, 572, 208 + (int)i * 42, 40, 34))
				adjust_option(i, -1);
			if (clicked(in, 860, 208 + (int)i * 42, 40, 34))
				adjust_option(i, 1);
		}
		if (clicked(in, 240, 600, 220, 44) || key == UI_ENTER)
			apply_options();
		if (clicked(in, 480, 600, 180, 44) || key == UI_ESC)
			change_screen(app.options_return);
		if (clicked(in, 680, 600, 220, 44)) {
			options_default(&app.draft);
			strlcpy(app.draft.username, app.options.username, sizeof(app.draft.username));
		}
		break;
	case VIDEO_CONFIRM:
		if (clicked(in, 290, 380, 460, 44) || key == UI_ENTER) {
			app.video_deadline = 0;
			save_options();
			change_screen(app.options_return);
		}
		if (clicked(in, 290, 440, 460, 44) || key == UI_ESC) {
			app.video_deadline = 0;
			app.options = app.previous;
			ui_configure(&app.options);
			app.draft = app.options;
			change_screen(OPTIONS);
		}
		break;
	default:
		break;
	}
}

static void
options_view(const struct Input *in)
{
	static const char *labels[] = { "Window resolution", "Fullscreen", "VSync", "Frame limit",
		"Sound volume", "Motion effects", "Sequence speed", "Automatic playback" };
	static const char *speeds[] = { "Slow", "Normal", "Fast" };
	const struct Options *o;
	const struct Resolution *r;
	char value[64];
	unsigned i, caps;
	int y, enabled;

	o = &app.draft;
	r = &resolutions[o->resolution];
	caps = ui_caps();
	ui_text(240, 170, 24, INK, "Options");
	for (i = 0; i < LEN(labels); i++) {
		y = 208 + (int)i * 42;
		enabled = (i > 4 || i == 3 || (i < 2 && (caps & UI_DISPLAY)) ||
		    (i == 2 && (caps & UI_VSYNC)) || (i == 4 && (caps & UI_AUDIO)));
		ui_rect(240, y, 660, 34, app.option_row == (int)i ? 0x30354a : SURFACE);
		ui_text(254, y + 9, 14, enabled ? INK : MUTED, labels[i]);
		switch (i) {
		case 0: snprintf(value, sizeof(value), "%u x %u", r->width, r->height); break;
		case 1: strlcpy(value, o->fullscreen ? "On / desktop size" : "Off", sizeof(value)); break;
		case 2: strlcpy(value, o->vsync ? "On" : "Off", sizeof(value)); break;
		case 3:
			if (o->fps) snprintf(value, sizeof(value), "%u FPS", o->fps);
			else strlcpy(value, "Unlimited", sizeof(value));
			break;
		case 4: snprintf(value, sizeof(value), "%u%%", o->volume); break;
		case 5: strlcpy(value, o->motion ? "On" : "Off", sizeof(value)); break;
		case 6: strlcpy(value, speeds[o->speed], sizeof(value)); break;
		default: strlcpy(value, o->automatic ? "On" : "Off", sizeof(value)); break;
		}
		if (!enabled)
			strlcpy(value, i == 4 ? "Unavailable" : "Fixed / X11", sizeof(value));
		ui_text(736 - ui_text_width(14, value) / 2, y + 9, 14, enabled ? GOLD_COLOR : MUTED, value);
		if (enabled) {
			button(in, 572, y, 40, 34, "<", app.option_row == (int)i);
			button(in, 860, y, 40, 34, ">", app.option_row == (int)i);
		}
	}
	ui_text(240, 565, 14, MUTED, "Arrows: select and change / Enter: apply / Esc: cancel");
	button(in, 240, 600, 220, 44, "Apply", 1);
	button(in, 480, 600, 180, 44, "Cancel", 0);
	button(in, 680, 600, 220, 44, "Defaults", 0);
}

void
menu_view(const struct Input *in)
{
	const struct MenuEntry *entry;
	static const char *help_titles[] = { "Build an economy", "Route items", "Sequence, then activate", "Play with someone" };
	static const char *help_text[] = {
		"You start with three pipes and one generator in inventory. The shop sells machines. Placing a machine spends only its tile surcharge. Prices rise toward the opponent. Generators make energy; harvesters spend energy to collect wood, stone or gold. Pipe these resources to your base and click them in Scan to sell them.",
		"R turns the placement preview. T cycles all eight pipe shapes. Gold circles mark inputs and arrows mark outputs. Pipes pull one item from an input and pass it forward, or hold it when blocked. Chests store four items. Scan a generator or harvester and cycle Auto-output to choose a neighboring output tile.",
		"Z selects sequencing. Click machines in order, then Run sequence. Undo removes the last queued machine; Clear empties the queue. Click or press Space to advance playback. A toggles automatic playback. F activates weapons using stored energy. Passing the turn does not automatically sequence machines. Both halves of a base share five HP.",
		"Normal and Godmode are two players sharing a screen. For network play, start the C server, then open Multiplayer on each computer. Use the public queue, create a private room, or join using its code. Semicolon opens chat. A departed player pauses the room; a replacement starts a fresh match. M opens the match menu."
	};
	char buf[160];
	unsigned i;
	int x, y, size;
	double angle;

	background(1);
	size = app.screen == MENU ? 40 : 32;
	ui_text((WIDTH - ui_text_width(size, "Chess But Plumbing")) / 2,
	    app.screen == MENU ? 102 : 84, size, PURPLE, "Chess But Plumbing");
	switch (app.screen) {
	case MENU:
		for (i = 0; i < LEN(main_buttons); i++) {
			entry = &main_buttons[i];
			if (entry->target != PLAY || app.has_game)
				menu_button(in, entry->x, entry->y, entry->w, entry->h, entry->label, entry->primary);
		}
		snprintf(buf, sizeof(buf), "Current username: %.24s", app.options.username);
		ui_text(48, 622, 16, MUTED, buf);
		break;
	case SINGLE:
		ui_text(290, 204, 20, INK, "Play Singleplayer");
		menu_button(in, 290, 260, 460, 46, "Normal", 0);
		menu_button(in, 290, 320, 460, 46, "Godmode", 0);
		menu_button(in, 290, 380, 460, 46, "Tutorial", 0);
		menu_button(in, 290, 500, 460, 46, "Back", 0);
		break;
	case SETUP:
		ui_text(290, 212, 20, INK, app.godmode ? "Godmode / starting pack" : "Normal / starting pack");
		ui_rect(290, 264, 460, 166, SURFACE);
		outline(290, 264, 460, 166, GOLD_COLOR);
		ui_text(312, 284, 24, GOLD_COLOR, base_pack.name);
		paragraph(312, 326, 45, base_pack.description, INK);
		if (app.godmode)
			ui_text(312, 404, 14, PURPLE, "9999 scrap");
		button(in, 290, 472, 460, 46, "Ready", 1);
		button(in, 290, 532, 460, 46, "Back", 0);
		break;
	case TUTORIALS:
		ui_text(290, 188, 20, INK, "Tutorials");
		for (i = 0; i < LEN(lessons); i++)
			button(in, 290, 230 + (int)i * 60, 460, 46, lessons[i].name, 0);
		button(in, 290, 510, 460, 46, "Back", 0);
		break;
	case MULTI:
		ui_text(290, 176, 20, INK, "Play Multiplayer");
		ui_text(290, 212, 14, MUTED, "Server");
		ui_text(290, 262, 14, MUTED, "Port");
		ui_text(290, 312, 14, MUTED, "Room code");
		field(0, 390, 202, 360, app.host);
		field(1, 390, 252, 360, app.port);
		field(2, 390, 302, 360, app.code);
		button(in, 290, 376, 460, 44, "Enter Random Queue", 0);
		button(in, 290, 432, 460, 44, "Make Private", 0);
		button(in, 290, 488, 460, 44, "Join Private", 0);
		button(in, 290, 560, 460, 44, "Back", 0);
		break;
	case LOBBY:
		ui_text(290, 220, 24, INK, app.peer.fd == NET_INVALID ? "Connection closed" : app.room ? "Waiting for other players..." : "Joining room...");
		for (i = 0; i < 6; i++) {
			angle = (app.options.motion ? app.now * 1.7 : 0) + i * 1.0471976;
			x = 520 + (int)(cos(angle) * 52);
			y = 306 + (int)(sin(angle) * 13);
			ui_circle(x, y, 5, fx_blend(0x273c60, PURPLE, (float)i / 6 + 0.2f));
		}
		snprintf(buf, sizeof(buf), "Room code: %u / you are player %u", app.room, app.player);
		ui_text(290, 368, 18, GOLD_COLOR, buf);
		paragraph(290, 412, 48, "Share this code for a private game. Semicolon opens chat. A second public-queue client joins a public room automatically.", MUTED);
		button(in, 290, 500, 460, 44, "Cancel", 0);
		break;
	case RENAME:
		ui_text(290, 240, 24, INK, "Change Username");
		field(3, 290, 314, 460, app.editing);
		button(in, 290, 390, 460, 44, "Save", 1);
		button(in, 290, 450, 460, 44, "Cancel", 0);
		break;
	case HELP:
		if (app.help_piece >= 0) {
			ui_text(180, 218, 24, GOLD_COLOR, pieces[app.help_piece].name);
			paragraph(180, 270, 75, descriptions[app.help_piece], INK);
			snprintf(buf, sizeof(buf), "HP %u / inventory space %d / cost %u",
			    app.selected >= 0 && app.game.cells[app.selected].type == app.help_piece ?
			    app.game.cells[app.selected].hp : game_health((unsigned)app.help_piece),
			    game_capacity((unsigned)app.help_piece), pieces[app.help_piece].cost);
			ui_text(180, 462, 16, MUTED, buf);
		} else {
			snprintf(buf, sizeof(buf), "%d / 4   %s", app.help_page + 1, help_titles[app.help_page]);
			ui_text(290, 218, 20, GOLD_COLOR, buf);
			paragraph(290, 270, 49, help_text[app.help_page], INK);
			button(in, 290, 542, 215, 44, "Previous", 0);
			button(in, 535, 542, 215, 44, "Next", 0);
		}
		button(in, 290, 602, 460, 44, "Back", 0);
		break;
	case PAUSE:
		ui_text(290, 218, 24, INK, app.lesson >= 0 ? "Tutorial menu" : "Match menu");
		button(in, 290, 276, 460, 44, "Resume", 1);
		button(in, 290, 336, 460, 44, "Restart / local matches", 0);
		if (app.lesson >= 0)
			button(in, 290, 396, 460, 44, "Tutorial list", 0);
		button(in, 290, 456, 460, 44, "Leave match / main menu", 0);
		button(in, 290, 516, 460, 44, "Options", 0);
		break;
	case OPTIONS:
		options_view(in);
		break;
	case VIDEO_CONFIRM:
		ui_text(290, 240, 24, INK, "Keep these display settings?");
		snprintf(buf, sizeof(buf), "Reverting in %u seconds", (unsigned)MAX(0, ceil(app.video_deadline - app.now)));
		ui_text(290, 298, 18, GOLD_COLOR, buf);
		button(in, 290, 380, 460, 44, "Enter  Keep", 1);
		button(in, 290, 440, 460, 44, "Esc  Revert", 0);
		break;
	default:
		break;
	}
	ui_text(app.screen == MENU ? 48 : 290, app.screen == MENU ? 718 : 678, 14, MUTED, "Work in progress");
	if (app.now < app.notice_until) {
		if (app.screen == MENU)
			paragraph_lines(304, 554, 688, 2, app.message, GOLD_COLOR);
		else
			paragraph(40, 716, 104, app.message, GOLD_COLOR);
	}
}
