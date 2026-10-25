#include "ui.h"
#include "util.h"

#include <X11/Xlib.h>
#include <X11/Xutil.h>
#include <X11/keysym.h>
#include <errno.h>
#include <string.h>
#include <time.h>

static Display *display;
static Window window;
static Pixmap buffer;
static GC gc;
static Atom wm_delete;
static XFontStruct *fonts[3];
static struct timespec deadline;
static unsigned frame_limit = 60;

static void
clock_now(struct timespec *now)
{
	int saved;

	if (clock_gettime(CLOCK_MONOTONIC, now) < 0) {
		saved = errno;
		ui_close();
		errno = saved;
		eprintf("clock_gettime:");
	}
}

void
ui_open(const char *title)
{
	XSizeHints hints = { 0 };
	const char *error;
	unsigned i;
	static const char *names[] = { "9x15", "10x20", "12x24" };

	display = XOpenDisplay(NULL);
	if (!display)
		eprintf("cannot open X display; run from a graphical session");
	window = XCreateSimpleWindow(display, DefaultRootWindow(display),
	    0, 0, WIDTH, HEIGHT, 0, 0, 0);
	error = "cannot create X11 window";
	if (!window)
		goto fail;
	XStoreName(display, window, title);
	hints.flags = PMinSize | PMaxSize;
	hints.min_width = hints.max_width = WIDTH;
	hints.min_height = hints.max_height = HEIGHT;
	XSetWMNormalHints(display, window, &hints);
	XSelectInput(display, window, ExposureMask | KeyPressMask |
	    ButtonPressMask | PointerMotionMask | StructureNotifyMask);
	wm_delete = XInternAtom(display, "WM_DELETE_WINDOW", False);
	error = "cannot register X11 window close events";
	if (!wm_delete || !XSetWMProtocols(display, window, &wm_delete, 1))
		goto fail;
	gc = XCreateGC(display, window, 0, NULL);
	error = "cannot create X11 graphics context";
	if (!gc)
		goto fail;
	buffer = XCreatePixmap(display, window, WIDTH, HEIGHT,
	    (unsigned)DefaultDepth(display, DefaultScreen(display)));
	error = "cannot create X11 drawing surface";
	if (!buffer)
		goto fail;
	error = "cannot load X11 fixed font";
	for (i = 0; i < LEN(fonts); i++) {
		fonts[i] = XLoadQueryFont(display, names[i]);
		if (!fonts[i])
			fonts[i] = XLoadQueryFont(display, "fixed");
		if (!fonts[i])
			goto fail;
	}
	XMapWindow(display, window);
	clock_now(&deadline);
	return;
fail:
	ui_close();
	eprintf("%s", error);
}

void
ui_close(void)
{
	unsigned i;

	if (!display)
		return;
	for (i = 0; i < LEN(fonts); i++) {
		if (fonts[i])
			XFreeFont(display, fonts[i]);
		fonts[i] = NULL;
	}
	if (buffer)
		XFreePixmap(display, buffer);
	if (gc)
		XFreeGC(display, gc);
	if (window)
		XDestroyWindow(display, window);
	XCloseDisplay(display);
	display = NULL;
	window = buffer = 0;
	gc = NULL;
}

unsigned
ui_caps(void)
{
	return 0;
}

void
ui_configure(const struct Options *o)
{
	frame_limit = o->fps;
}

void
ui_sound(unsigned kind)
{
	(void)kind;
}

void
ui_poll(struct Input *in)
{
	XEvent e;
	KeySym key;
	char text[8];
	int n, i, used;

	in->click = in->right = in->key = in->quit = 0;
	in->wheel = 0;
	used = 0;
	in->text[0] = '\0';
	while (XPending(display)) {
		XNextEvent(display, &e);
		if (e.type == MotionNotify) {
			in->mx = e.xmotion.x;
			in->my = e.xmotion.y;
		} else if (e.type == ButtonPress) {
			in->mx = e.xbutton.x;
			in->my = e.xbutton.y;
			in->click = e.xbutton.button == Button1;
			in->right = e.xbutton.button == Button3;
			in->wheel += (e.xbutton.button == Button4) - (e.xbutton.button == Button5);
		} else if (e.type == ClientMessage && (Atom)e.xclient.data.l[0] == wm_delete) {
			in->quit = 1;
		} else if (e.type == KeyPress) {
			n = XLookupString(&e.xkey, text, sizeof(text), &key, NULL);
			for (i = 0; i < n && used < (int)sizeof(in->text) - 1; i++)
				if ((unsigned char)text[i] >= 32 && (unsigned char)text[i] <= 126)
					in->text[used++] = text[i];
			in->text[used] = '\0';
			if (key == XK_Escape)
				in->key = UI_ESC;
			else if (key == XK_Return || key == XK_KP_Enter)
				in->key = UI_ENTER;
			else if (key == XK_Delete)
				in->key = UI_DELETE;
			else if (key == XK_BackSpace)
				in->key = UI_BACKSPACE;
			else if (key == XK_Tab)
				in->key = UI_TAB;
			else if (key == XK_Up)
				in->key = UI_UP;
			else if (key == XK_Down)
				in->key = UI_DOWN;
			else if (key == XK_Left)
				in->key = UI_LEFT;
			else if (key == XK_Right)
				in->key = UI_RIGHT;
			else if (key == XK_Home)
				in->key = UI_HOME;
			else if (key == XK_End)
				in->key = UI_END;
			else if (n)
				in->key = (unsigned char)text[0];
		}
	}
}

double
ui_time(void)
{
	struct timespec now;

	clock_now(&now);
	return (double)now.tv_sec + (double)now.tv_nsec / 1000000000.0;
}

void
ui_rect(int x, int y, int w, int h, unsigned color)
{
	XSetForeground(display, gc, color);
	XFillRectangle(display, buffer, gc, x, y, (unsigned)w, (unsigned)h);
}

void
ui_begin(unsigned color)
{
	ui_rect(0, 0, WIDTH, HEIGHT, color);
}

void
ui_end(void)
{
	struct timespec now, delay;
	long ns;
	int saved;

	XCopyArea(display, buffer, window, gc, 0, 0, WIDTH, HEIGHT, 0, 0);
	XFlush(display);
	if (!frame_limit)
		return;
	clock_now(&now);
	if (deadline.tv_sec == now.tv_sec)
		ns = deadline.tv_nsec - now.tv_nsec;
	else if (deadline.tv_sec == now.tv_sec + 1)
		ns = 1000000000L - now.tv_nsec + deadline.tv_nsec;
	else
		ns = -1;
	if (ns > 0 && ns < 1000000000L) {
		delay = (struct timespec){ 0, ns };
		while (nanosleep(&delay, &delay) < 0)
			if (errno != EINTR) {
				saved = errno;
				ui_close();
				errno = saved;
				eprintf("nanosleep:");
			}
	} else {
		deadline = now;
	}
	deadline.tv_nsec += 1000000000L / (long)frame_limit;
	if (deadline.tv_nsec >= 1000000000L) {
		deadline.tv_sec++;
		deadline.tv_nsec -= 1000000000L;
	}
}

void
ui_line(int x1, int y1, int x2, int y2, int width, unsigned color)
{
	XSetForeground(display, gc, color);
	XSetLineAttributes(display, gc, (unsigned)width, LineSolid, CapRound, JoinRound);
	XDrawLine(display, buffer, gc, x1, y1, x2, y2);
}

void
ui_circle(int x, int y, int radius, unsigned color)
{
	XSetForeground(display, gc, color);
	XFillArc(display, buffer, gc, x - radius, y - radius,
	    (unsigned)(radius * 2), (unsigned)(radius * 2), 0, 360 * 64);
}

void
ui_text(int x, int y, int size, unsigned color, const char *s)
{
	XFontStruct *font;

	font = fonts[size >= 24 ? 2 : size >= 18 ? 1 : 0];
	XSetFont(display, gc, font->fid);
	XSetForeground(display, gc, color);
	XDrawString(display, buffer, gc, x, y + font->ascent, s, (int)strlen(s));
}

int
ui_text_width(int size, const char *s)
{
	XFontStruct *font;

	font = fonts[size >= 24 ? 2 : size >= 18 ? 1 : 0];
	return XTextWidth(font, s, (int)strlen(s));
}
