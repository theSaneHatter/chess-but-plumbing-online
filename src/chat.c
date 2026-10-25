#include "app.h"
#include "util.h"

#include <math.h>
#include <stdio.h>
#include <string.h>

// measurement and painting must wrap identically or the scrollbar drifts
static int
chat_layout(int offset, int paint)
{
	char buf[224], line[128];
	const char *s;
	unsigned i, player;
	int y;

	y = 0;
	for (i = 0; i < app.n_chats; i++) {
		player = app.chats[i].player;
		snprintf(buf, sizeof(buf), "%.20s: %s", app.players[player - 1][0] ? app.players[player - 1] : "Player", app.chats[i].text);
		for (s = buf; *s; y += 21) {
			s = wrap_line(line, sizeof(line), s, CHAT_W);
			if (paint && y >= offset && y + 21 <= offset + CHAT_H)
				ui_text(CHAT_X, CHAT_Y + y - offset, 14, player_color(player), line);
		}
		y += 6;
	}
	return y;
}

void
append_chat(unsigned player, const char *text)
{
	if (app.n_chats == LEN(app.chats)) {
		memmove(app.chats, app.chats + 1, (LEN(app.chats) - 1) * sizeof(*app.chats));
		app.n_chats--;
	}
	app.chats[app.n_chats].player = player;
	strlcpy(app.chats[app.n_chats++].text, text, sizeof(app.chats[0].text));
	app.chat_scroll = 0;
}

void
chat_input(const struct Input *in)
{
	char encoded[322], buf[336];
	int height, limit, thumb, position;

	if (in->key == UI_ESC || in->key == ';') {
		app.chat_open = 0;
		return;
	}
	height = chat_layout(0, 0);
	limit = MAX(0, height - CHAT_H);
	app.chat_scroll = MIN(app.chat_scroll, limit);
	if (in->key == UI_UP || in->key == UI_DOWN || in->wheel) {
		app.chat_scroll = (int)lroundf(MAX(0, MIN(limit, app.chat_scroll +
		    (in->wheel + (in->key == UI_UP) - (in->key == UI_DOWN)) * CHAT_STEP)));
	} else if (limit && clicked(in, CHAT_BAR_X - 4, CHAT_Y, CHAT_BAR_W + 8, CHAT_H)) {
		thumb = MAX(24, CHAT_H * CHAT_H / height);
		position = MAX(0, MIN(CHAT_H - thumb, in->my - CHAT_Y - thumb / 2));
		app.chat_scroll = limit - position * limit / (CHAT_H - thumb);
	} else if (in->key == UI_ENTER && app.chat_text[0]) {
		if (app.online) {
			text_encode(app.chat_text, encoded, sizeof(encoded));
			snprintf(buf, sizeof(buf), "CHAT %s", encoded);
			if (net_queue(&app.peer, buf) < 0)
				notice("Could not send chat message.");
		} else {
			append_chat(app.game.active, app.chat_text);
		}
		app.chat_text[0] = '\0';
		app.edits[4] = (struct TextEdit){ 0, 0, app.now };
	} else {
		field_click(in, 4, 190, 518, 660, app.chat_text);
		edit_text(app.chat_text, sizeof(app.chat_text), &app.edits[4], in, 0);
	}
}

void
chat_view(void)
{
	int height, limit, thumb, y;

	ui_rect(170, 174, 700, 414, BG);
	outline(170, 174, 700, 414, GOLD_COLOR);
	ui_text(190, 194, 20, PURPLE, "Chat / Esc closes / Wheel or Up and Down scroll");
	height = chat_layout(0, 0);
	limit = MAX(0, height - CHAT_H);
	app.chat_scroll = MIN(app.chat_scroll, limit);
	chat_layout(limit - app.chat_scroll, 1);
	if (limit) {
		thumb = MAX(24, CHAT_H * CHAT_H / height);
		y = CHAT_Y + (limit - app.chat_scroll) * (CHAT_H - thumb) / limit;
		ui_rect(CHAT_BAR_X, CHAT_Y, CHAT_BAR_W, CHAT_H, SURFACE);
		ui_rect(CHAT_BAR_X, y, CHAT_BAR_W, thumb, GOLD_COLOR);
	}
	field(4, 190, 518, 660, app.chat_text);
}
