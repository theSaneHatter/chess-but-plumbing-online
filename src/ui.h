#ifndef UI_H
#define UI_H

#include "options.h"

enum { WIDTH = 1040, HEIGHT = 760 };
enum { UI_ESC = 256, UI_ENTER, UI_DELETE, UI_TAB, UI_UP, UI_DOWN, UI_LEFT, UI_RIGHT,
	UI_BACKSPACE, UI_HOME, UI_END, UI_FULLSCREEN };
enum { UI_DISPLAY = 1, UI_VSYNC = 2, UI_AUDIO = 4 };
enum { UI_CLICK, UI_BUILD, UI_MOVE, UI_SHOT, UI_HIT, UI_TURN, UI_SELL, UI_NSOUNDS };

struct Input {
	int mx, my, click, right, key, quit;
	float wheel;
	char text[64];
};

void ui_open(const char *);
void ui_close(void);
unsigned ui_caps(void);
void ui_configure(const struct Options *);
void ui_sound(unsigned);
void ui_poll(struct Input *);
void ui_begin(unsigned);
void ui_end(void);
void ui_rect(int, int, int, int, unsigned);
void ui_line(int, int, int, int, int, unsigned);
void ui_circle(int, int, int, unsigned);
void ui_text(int, int, int, unsigned, const char *);
int ui_text_width(int, const char *);
double ui_time(void);

#endif
