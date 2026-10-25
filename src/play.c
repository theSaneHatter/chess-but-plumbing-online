#include "app.h"
#include "util.h"

#include <ctype.h>
#include <stdio.h>

unsigned
shop_list(unsigned *list)
{
	unsigned i, n;

	for (i = n = 0; i < NPIECES; i++)
		if (game_available(i))
			list[n++] = i;
	return n;
}

static void
show_shop_info(unsigned type)
{
	if (game_available(type))
		app.shop_info = app.build = type;
}

static void
shop_info_input(const struct Input *in)
{
	if (in->key == UI_ESC || in->key == 'h' || in->right ||
	    clicked(in, INFO_BACK_X, INFO_BUTTON_Y, INFO_BUTTON_W, INFO_BUTTON_H) ||
	    (in->click && !inside(in, INFO_X, INFO_Y, INFO_W, INFO_H))) {
		app.shop_info = 0;
		return;
	}
	if (in->key == UI_ENTER || clicked(in, INFO_BUY_X, INFO_BUTTON_Y, INFO_BUTTON_W, INFO_BUTTON_H))
		submit(BUY, -1, app.shop_info);
}

static void
select_build(unsigned type)
{
	app.build = type;
	app.tool = PLACE_TOOL;
	app.tab = STOCK_TAB;
	notice("Place from inventory. R rotates the preview; T changes the pipe shape.");
}

static void
cycle_variant(void)
{
	if (app.tool == PLACE_TOOL) {
		app.variant = (app.variant + 1) % 8;
	} else if (app.selected >= 0 && app.game.cells[app.selected].type == PIPE) {
		submit(VARIANT, app.selected, (app.game.cells[app.selected].variant + 1) % 8);
	}
}

static void
play_keys(const struct Input *in, int key)
{
	if (key == 'q' || in->right)
		app.tool = INSPECT_TOOL;
	if (key >= '1' && key <= '5')
		select_build(base_pack.shortcuts[key - '1']);
	if (key == 'c') {
		app.tab = STOCK_TAB;
		app.tool = PLACE_TOOL;
	}
	if (key == 's') {
		app.tab = SHOP_TAB;
		app.tool = INSPECT_TOOL;
	}
	if (key == 'i') {
		app.tab = SCAN_TAB;
		app.tool = INSPECT_TOOL;
	}
	if (key == 'z')
		app.tool = SEQUENCE_TOOL;
	if (key == 'f')
		app.tool = FIRE_TOOL;
	if (key == 'a')
		app.tool = ROTATE_TOOL;
	if (key == 'x' || key == UI_DELETE) {
		app.tool = REMOVE_TOOL;
		app.tab = SCAN_TAB;
	}
	if (key == 'r') {
		if (app.tool == PLACE_TOOL)
			app.dir = (app.dir + 1) % 4;
		else if (app.tool == REMOVE_TOOL)
			submit(REPACK, app.selected, 0);
		else
			submit(ROTATE, app.selected >= 0 ? app.selected : app.hover, 0);
	}
	if (key == 't')
		cycle_variant();
	if (key == 'o' && app.selected >= 0)
		submit(OUTPUT, app.selected, (app.game.cells[app.selected].out + 1) % 5);
	if (key == 'u' && app.sequence_count)
		app.sequence_count--;
	if (key == 'k')
		clear_sequence();
	if (key == UI_UP && app.page)
		app.page--;
	if (key == UI_DOWN)
		app.page++;
	if (key == UI_ENTER) {
		if (app.tool == SEQUENCE_TOOL)
			run_sequence();
		else if (app.tab == SHOP_TAB)
			submit(BUY, -1, app.build);
		else
			submit(END, -1, 0);
	}
}

static void
play_click(const struct Input *in)
{
	const struct Cell *c;
	unsigned list[NPIECES], count, row, i;

	if (app.hover >= 0) {
		app.selected = app.hover;
		switch (app.tool) {
		case PLACE_TOOL:
			submit(PLACE, app.hover, app.build);
			break;
		case SEQUENCE_TOOL:
			queue_cell((unsigned)app.hover);
			break;
		case FIRE_TOOL:
			submit(FIRE, app.hover, 0);
			break;
		case ROTATE_TOOL:
			submit(ROTATE, app.hover, 0);
			break;
		default:
			app.tab = SCAN_TAB;
			break;
		}
		return;
	}
	for (i = 0; i < 3; i++)
		if (clicked(in, PANEL + (int)i * 120, 192, 112, 30)) {
			app.tab = i;
			app.page = 0;
			app.tool = i == STOCK_TAB ? PLACE_TOOL : INSPECT_TOOL;
		}
	if (app.tab == STOCK_TAB || app.tab == SHOP_TAB) {
		count = shop_list(list);
		if (app.page * 5 >= count)
			app.page = 0;
		for (row = 0; row < 5 && app.page * 5 + row < count; row++)
			if (clicked(in, PANEL, 238 + (int)row * 36, app.tab == SHOP_TAB ? PW - 72 : PW, 31)) {
				app.build = list[app.page * 5 + row];
				app.tool = app.tab == STOCK_TAB ? PLACE_TOOL : INSPECT_TOOL;
			}
		if (app.tab == SHOP_TAB && clicked(in, PANEL, 426, PW - 74, 30))
			submit(BUY, -1, app.build);
		if (count && clicked(in, PANEL + PW - 64, 426, 64, 30))
			app.page = (app.page + 1) % ((count + 4) / 5);
		if (app.tab == STOCK_TAB && clicked(in, PANEL, 426, PW - 74, 30))
			cycle_variant();
	} else if (app.selected >= 0) {
		c = &app.game.cells[app.selected];
		if (app.tool == REMOVE_TOOL) {
			if (clicked(in, PANEL, REPACK_Y, PW, INSPECT_ACTION_H))
				submit(REPACK, app.selected, 0);
			if (clicked(in, PANEL, INSPECT_ACTION_Y, PW, INSPECT_ACTION_H))
				submit(DELETE, app.selected, 0);
		} else {
			if ((c->type == GENERATOR || c->type == HARVESTER) && clicked(in, PANEL, INSPECT_ACTION_Y, PW, INSPECT_ACTION_H))
				submit(OUTPUT, app.selected, (c->out + 1) % 5);
			if (c->type == PIPE && clicked(in, PANEL, INSPECT_ACTION_Y, PW, INSPECT_ACTION_H))
				cycle_variant();
			if (c->type == BASE)
				for (i = 0; i < c->items; i++)
					if (clicked(in, PANEL + (int)i * 58, 342, 54, 47))
						submit(SELL, app.selected, i);
		}
	}
	if (clicked(in, PANEL, 474, 170, 34))
		app.tool = SEQUENCE_TOOL;
	if (clicked(in, PANEL + 182, 474, 170, 34))
		app.tool = FIRE_TOOL;
	if (clicked(in, PANEL, 518, 170, 34))
		app.tool = ROTATE_TOOL;
	if (clicked(in, PANEL + 182, 518, 170, 34)) {
		app.tool = REMOVE_TOOL;
		app.tab = SCAN_TAB;
	}
	if (clicked(in, PANEL, 562, 170, 34))
		run_sequence();
	if (clicked(in, PANEL + 182, 562, 170, 34) && app.sequence_count)
		app.sequence_count--;
	if (clicked(in, PANEL, 606, 170, 38))
		clear_sequence();
	if (clicked(in, PANEL + 182, 606, 170, 38))
		submit(END, -1, 0);
}

static void
play_input(const struct Input *in)
{
	unsigned list[NPIECES], count, row;
	int key;

	app.hover = -1;
	if (inside(in, BX, BY, BOARD * TILE, BOARD * TILE))
		app.hover = (in->my - BY) / TILE * BOARD + (in->mx - BX) / TILE;
	key = in->key >= 'A' && in->key <= 'Z' ? tolower(in->key) : in->key;
	if (key == ';') {
		app.chat_open = 1;
		focus_field(4, app.chat_text);
		return;
	}
	if (app.lesson_done && clicked(in, PANEL, LESSON_FINISH_Y, PW, LESSON_FINISH_H)) {
		notice("Tutorial complete.");
		leave_match(TUTORIALS);
		return;
	}
	if (app.game.winner) {
		if (key == 'n' || clicked(in, 290, 398, 460, 44)) {
			if (app.lesson >= 0)
				start_local(app.lesson);
			else
				submit(RESET, -1, 0);
		}
		if (key == UI_ESC || clicked(in, 290, 456, 460, 44))
			leave_match(MENU);
		return;
	}
	if (key == 'h' || (app.tab == SCAN_TAB && clicked(in, PANEL + PW - 64, 232, 64, 28))) {
		if (app.tab == SHOP_TAB)
			show_shop_info(app.build);
		else
			show_help(app.selected >= 0 && app.game.cells[app.selected].type ? app.game.cells[app.selected].type : -1, PLAY);
		return;
	}
	if (app.tab == SHOP_TAB && in->click) {
		count = shop_list(list);
		if (app.page * 5 >= count)
			app.page = 0;
		for (row = 0; row < 5 && app.page * 5 + row < count; row++)
			if (clicked(in, PANEL + PW - 64, 238 + (int)row * 36, 64, 31)) {
				show_shop_info(list[app.page * 5 + row]);
				return;
			}
	}
	if (app.playing) {
		if (key == UI_ESC || key == 'q') {
			clear_sequence();
			notice("Playback stopped. Completed steps remain applied.");
		} else if (key == 'a') {
			app.autoplay = !app.autoplay;
		} else if (key == ' ' || key == UI_ENTER || in->click) {
			advance_sequence();
		}
		return;
	}
	if (app.lesson >= 0 && clicked(in, 40, 710, 960, 46)) {
		app.tip = (app.tip + 1) % (int)lessons[app.lesson].n_tips;
		return;
	}
	if (key == 'm' || clicked(in, 462, 24, 138, 30)) {
		change_screen(PAUSE);
		return;
	}
	if (key == UI_ESC) {
		if (app.tool == INSPECT_TOOL)
			change_screen(PAUSE);
		else
			app.tool = INSPECT_TOOL;
		return;
	}
	play_keys(in, key);
	if (in->click)
		play_click(in);
}

void
input(const struct Input *in)
{
	if (app.transition > 0)
		return;
	if (in->key == UI_FULLSCREEN && (ui_caps() & UI_DISPLAY) && app.screen != VIDEO_CONFIRM) {
		app.options.fullscreen = !app.options.fullscreen;
		app.draft.fullscreen = app.options.fullscreen;
		ui_configure(&app.options);
		return;
	}
	if (in->click)
		ui_sound(UI_CLICK);
	if (app.chat_open) {
		chat_input(in);
		return;
	}
	if (app.screen == PLAY && app.shop_info) {
		shop_info_input(in);
		return;
	}
	if (app.screen == PLAY)
		play_input(in);
	else
		menu_input(in);
}
