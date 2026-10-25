#include "app.h"
#include "util.h"

#include <math.h>
#include <string.h>

unsigned
player_color(unsigned player)
{
	return player == 1 ? TEAL : player == 2 ? COPPER : MUTED;
}

int
inside(const struct Input *in, int x, int y, int w, int h)
{
	return in->mx >= x && in->mx < x + w && in->my >= y && in->my < y + h;
}

void
outline(int x, int y, int w, int h, unsigned color)
{
	ui_line(x, y, x + w - 1, y, 1, color);
	ui_line(x, y + h - 1, x + w - 1, y + h - 1, 1, color);
	ui_line(x, y, x, y + h - 1, 1, color);
	ui_line(x + w - 1, y, x + w - 1, y + h - 1, 1, color);
}

void
text_fit(int x, int y, int size, int width, unsigned color, const char *text)
{
	char buf[192];
	size_t n;
	int truncated, ellipsis;

	if (width <= 0)
		return;
	truncated = strlcpy(buf, text, sizeof(buf)) >= sizeof(buf);
	if (truncated || ui_text_width(size, buf) > width) {
		ellipsis = ui_text_width(size, "...");
		if (ellipsis > width)
			return;
		n = strlen(buf);
		while (n && (n + 3 >= sizeof(buf) || ui_text_width(size, buf) + ellipsis > width))
			buf[--n] = '\0';
		memcpy(buf + n, "...", 4);
	}
	ui_text(x, y, size, color, buf);
}

void
button(const struct Input *in, int x, int y, int w, int h, const char *label, int active)
{
	int hover, size;

	hover = inside(in, x, y, w, h);
	size = ui_text_width(16, label) <= w - 28 ? 16 : 14;
	ui_rect(x, y, w, h, active ? 0x3b3856 : hover ? 0x3b304c : RED);
	outline(x, y, w, h, active || hover ? GOLD_COLOR : 0x835165);
	text_fit(x + 14, y + (h - size) / 2, size, w - 28, active || hover ? GOLD_COLOR : INK, label);
}

void
menu_button(const struct Input *in, int x, int y, int w, int h, const char *label, int primary)
{
	int hover, size;

	hover = inside(in, x, y, w, h);
	size = primary ? 22 : 16;
	ui_rect(x, y, w, h, primary ? (hover ? 0xab173b : 0x960a28) : (hover ? 0x333d52 : SURFACE));
	outline(x, y, w, h, hover || primary ? 0xc8961e : EDGE);
	ui_text(x + (w - ui_text_width(size, label)) / 2, y + (h - size) / 2,
	    size, primary ? PURPLE : hover ? GOLD_COLOR : INK, label);
}

int
clicked(const struct Input *in, int x, int y, int w, int h)
{
	return in->click && inside(in, x, y, w, h);
}

const char *
wrap_line(char *line, size_t cap, const char *s, int width)
{
	size_t n, last;

	n = last = 0;
	while (s[n] && s[n] != '\n' && n + 1 < cap) {
		line[n] = s[n];
		line[n + 1] = '\0';
		if (ui_text_width(14, line) > width && n)
			break;
		if (s[n] == ' ')
			last = n;
		n++;
	}
	if (s[n] && s[n] != '\n' && last)
		n = last;
	line[n] = '\0';
	s += n;
	return s + (*s == '\n' || *s == ' ');
}

void
paragraph_lines(int x, int y, int width, unsigned lines, const char *s, unsigned color)
{
	char line[128];
	size_t n;

	while (*s && lines--) {
		s = wrap_line(line, sizeof(line), s, width);
		if (!lines && *s) {
			n = strlen(line);
			while (n && (n + 3 >= sizeof(line) ||
			    ui_text_width(14, line) > width - ui_text_width(14, "...")))
				line[--n] = '\0';
			memcpy(line + n, "...", 4);
		}
		ui_text(x, y, 14, color, line);
		y += 21;
	}
}

void
paragraph(int x, int y, int columns, const char *s, unsigned color)
{
	paragraph_lines(x, y, columns * 9, HEIGHT / 21, s, color);
}

void
focus_field(int index, const char *text)
{
	app.field = index;
	app.edits[index] = (struct TextEdit){ strlen(text), 0, app.now };
}

void
edit_text(char *text, size_t size, struct TextEdit *edit, const struct Input *in, int numeric)
{
	size_t n, i;
	int key;

	n = strlen(text);
	key = in->key;
	edit->cursor = MIN(edit->cursor, n);
	if (key)
		edit->blink = app.now;
	if (key == UI_LEFT && edit->cursor)
		edit->cursor--;
	else if (key == UI_RIGHT && edit->cursor < n)
		edit->cursor++;
	else if (key == UI_HOME)
		edit->cursor = 0;
	else if (key == UI_END)
		edit->cursor = n;
	else if (key == UI_BACKSPACE && edit->cursor) {
		memmove(text + edit->cursor - 1, text + edit->cursor, n - edit->cursor + 1);
		edit->cursor--;
	} else if (key == UI_DELETE && edit->cursor < n) {
		memmove(text + edit->cursor, text + edit->cursor + 1, n - edit->cursor);
	} else if (in->text[0]) {
		for (i = 0; in->text[i] && n + 1 < size; i++)
			if (in->text[i] >= 32 && in->text[i] <= 126 &&
			    (!numeric || (in->text[i] >= '0' && in->text[i] <= '9'))) {
				memmove(text + edit->cursor + 1, text + edit->cursor, n - edit->cursor + 1);
				text[edit->cursor++] = in->text[i];
				n++;
				edit->blink = app.now;
			}
	} else if (key >= 32 && key <= 126 && n + 1 < size && (!numeric || (key >= '0' && key <= '9'))) {
		memmove(text + edit->cursor + 1, text + edit->cursor, n - edit->cursor + 1);
		text[edit->cursor++] = (char)key;
	}
}

static int
edit_span(const char *text, struct TextEdit *edit, int width, char *visible, size_t size)
{
	size_t n, end;
	int caret;

	n = strlen(text);
	edit->cursor = MIN(edit->cursor, n);
	edit->start = MIN(edit->start, edit->cursor);
	for (;;) {
		n = MIN(edit->cursor - edit->start, size - 1);
		memcpy(visible, text + edit->start, n);
		visible[n] = '\0';
		if (ui_text_width(14, visible) <= width || edit->start == edit->cursor)
			break;
		edit->start++;
	}
	caret = ui_text_width(14, visible);
	end = edit->start;
	visible[0] = '\0';
	while (text[end] && end - edit->start + 1 < size) {
		visible[end - edit->start] = text[end];
		visible[end - edit->start + 1] = '\0';
		if (ui_text_width(14, visible) > width) {
			visible[end - edit->start] = '\0';
			break;
		}
		end++;
	}
	return caret;
}

void
field_click(const struct Input *in, int index, int x, int y, int w, const char *text)
{
	struct TextEdit *edit;
	char visible[192];
	size_t i;
	int before, after;
	char saved;

	if (!clicked(in, x, y, w, 34))
		return;
	if (app.field != index)
		focus_field(index, text);
	edit = &app.edits[index];
	edit_span(text, edit, w - 24, visible, sizeof(visible));
	before = 0;
	for (i = 0; visible[i]; i++) {
		saved = visible[i + 1];
		visible[i + 1] = '\0';
		after = ui_text_width(14, visible);
		visible[i + 1] = saved;
		if (in->mx - x - 10 < (before + after) / 2)
			break;
		before = after;
	}
	edit->cursor = edit->start + i;
	edit->blink = app.now;
}

void
field(int index, int x, int y, int w, const char *value)
{
	struct TextEdit inactive, *edit;
	char visible[192];
	int caret;

	inactive = (struct TextEdit){ strlen(value), 0, 0 };
	edit = app.field == index ? &app.edits[index] : &inactive;
	caret = edit_span(value, edit, w - 24, visible, sizeof(visible));
	ui_rect(x, y, w, 34, BG);
	outline(x, y, w, 34, app.field == index ? GOLD_COLOR : EDGE);
	ui_text(x + 10, y + 8, 14, INK, visible);
	if (app.field == index && fmod(app.now - edit->blink, 1) < 0.5)
		ui_rect(x + 11 + caret, y + 8, 2, 17, GOLD_COLOR);
}
