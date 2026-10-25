#ifndef APP_H
#define APP_H

#include "content.h"
#include "fx.h"
#include "net.h"
#include "options.h"
#include "pieces.h"
#include "protocol.h"
#include "ui.h"

enum { BX = 40, BY = 112, TILE = 70, PANEL = 648, PW = 352 };
enum { REPACK_Y = 402, INSPECT_ACTION_Y = 436, INSPECT_ACTION_H = 28,
	LESSON_FINISH_Y = 656, LESSON_FINISH_H = 38,
	INFO_X = 172, INFO_Y = 148, INFO_W = 696, INFO_H = 456,
	INFO_BUY_X = INFO_X + 32, INFO_BACK_X = INFO_X + 364,
	INFO_BUTTON_Y = INFO_Y + INFO_H - 70, INFO_BUTTON_W = 300,
	INFO_BUTTON_H = 38 };
enum { CHAT_X = 190, CHAT_Y = 232, CHAT_W = 636, CHAT_H = 270,
	CHAT_BAR_X = 840, CHAT_BAR_W = 10, CHAT_STEP = 27 };
enum { BG = 0x101923, MENU_BG = 0x142649, INK = 0xe9e3f3, MUTED = 0x9da8bd,
	TEAL = 0x67d8c2, COPPER = 0xf1aa74, GOLD_COLOR = 0xecc46a,
	SURFACE = 0x202a3b, EDGE = 0x40516b, PURPLE = 0xb59bdf, RED = 0x682c43 };
enum Screen { MENU, SINGLE, MULTI, SETUP, TUTORIALS, PLAY, PAUSE, HELP, LOBBY, RENAME,
	OPTIONS, VIDEO_CONFIRM };
enum Tool { INSPECT_TOOL, PLACE_TOOL, SEQUENCE_TOOL, FIRE_TOOL, ROTATE_TOOL, REMOVE_TOOL };
enum PanelTab { STOCK_TAB, SHOP_TAB, SCAN_TAB };

struct ChatMessage {
	unsigned player;
	char text[161];
};

struct TextEdit {
	size_t cursor, start;
	double blink;
};

struct AppState {
	struct Game game;
	struct Peer peer;
	struct Effects fx;
	struct Options options, draft, previous;
	struct TextEdit edits[5];
	unsigned player, room, build, dir, variant, tab, page, shop_info;
	int online, ready, got_state, pending, acknowledged, sequence_pending;
	int screen, destination, quit, has_game, godmode, field, options_return, option_row;
	int tool, selected, hover, lesson, lesson_done, tip, help_page, help_piece, help_return;
	unsigned sequence[NCELLS], sequence_count, play_pos;
	int playing, autoplay, chat_open, chat_scroll;
	struct ChatMessage chats[24];
	unsigned n_chats;
	double now, transition, wait_since, notice_until, video_deadline, next_step;
	char config_path[512];
	char host[128], port[6], code[7], editing[25];
	char players[2][25], chat_text[161], message[160];
};

extern struct AppState app;

unsigned view_player(void);
void notice(const char *s);
void change_screen(int screen);
void clear_sequence(void);
void start_local(int lesson);
void leave_match(int target);
void submit(unsigned kind, int cell, unsigned value);
void network(void);
void connect_match(const char *mode);
void queue_cell(unsigned i);
void run_sequence(void);
void advance_sequence(void);
void update(float dt);
unsigned player_color(unsigned player);
int inside(const struct Input *in, int x, int y, int w, int h);
void outline(int x, int y, int w, int h, unsigned color);
void text_fit(int x, int y, int size, int width, unsigned color, const char *text);
void button(const struct Input *in, int x, int y, int w, int h, const char *label, int active);
void menu_button(const struct Input *in, int x, int y, int w, int h, const char *label, int primary);
int clicked(const struct Input *in, int x, int y, int w, int h);
const char *wrap_line(char *line, size_t cap, const char *s, int width);
void paragraph_lines(int x, int y, int width, unsigned lines, const char *s, unsigned color);
void paragraph(int x, int y, int columns, const char *s, unsigned color);
void focus_field(int index, const char *text);
void edit_text(char *text, size_t size, struct TextEdit *edit, const struct Input *in, int numeric);
void field_click(const struct Input *in, int index, int x, int y, int w, const char *text);
void field(int index, int x, int y, int w, const char *value);
void append_chat(unsigned player, const char *text);
void chat_input(const struct Input *in);
void chat_view(void);
unsigned shop_list(unsigned *list);
void input(const struct Input *in);
void show_help(int piece, int from);
void menu_input(const struct Input *in);
void menu_view(const struct Input *in);
void background(int menu);
void draw(const struct Input *in);

#endif
