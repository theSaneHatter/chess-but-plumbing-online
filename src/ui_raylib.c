#include "ui.h"
#include "util.h"

#include <math.h>
#include <raylib.h>

static RenderTexture2D canvas;
static Sound sounds[UI_NSOUNDS];
static unsigned n_sounds;
static int audio, audio_device;
static const unsigned sound_frequencies[UI_NSOUNDS] = {
	660, 330, 880, 150, 95, 440, 1100
};
static unsigned volume;
static unsigned window_resolution = NRESOLUTIONS;
static float scale = 1;
static Vector2 window_dpi = { 1, 1 };
static int offset_x, offset_y;

static void
viewport(void)
{
	int width;
	int height;

	// dpi can make window points differ from framebuffer pixels
	window_dpi = GetWindowScaleDPI();
	if (window_dpi.x <= 0)
		window_dpi.x = 1;
	if (window_dpi.y <= 0)
		window_dpi.y = 1;
	width = GetRenderWidth();
	height = GetRenderHeight();
	scale = MIN((float)width / WIDTH, (float)height / HEIGHT);
	if (scale <= 0)
		scale = 1;
	offset_x = (int)((width - WIDTH * scale) / 2);
	offset_y = (int)((height - HEIGHT * scale) / 2);
}

static int
resize_canvas(void)
{
	RenderTexture2D next;
	int width;
	int height;

	width = GetRenderWidth();
	height = GetRenderHeight();
	if (width <= 0 || height <= 0)
		return canvas.id != 0;
	if (canvas.texture.width == width && canvas.texture.height == height)
		return 1;
	next = LoadRenderTexture(width, height);
	if (!IsRenderTextureValid(next)) {
		UnloadRenderTexture(next);
		return 0;
	}
	if (canvas.id)
		UnloadRenderTexture(canvas);
	canvas = next;
	SetTextureFilter(canvas.texture, TEXTURE_FILTER_POINT);
	return 1;
}

static void
close_audio(void)
{
	audio = 0;
	while (n_sounds) {
		n_sounds--;
		UnloadSound(sounds[n_sounds]);
		sounds[n_sounds] = (Sound){ 0 };
	}
	if (audio_device)
		CloseAudioDevice();
	audio_device = 0;
}

static void
open_audio(void)
{
	short samples[4410];
	Wave wave;
	unsigned i;
	unsigned j;
	float t;
	float envelope;
	float frequency;

	close_audio();
	InitAudioDevice();
	audio_device = IsAudioDeviceReady();
	if (!audio_device)
		return;
	wave = (Wave){ LEN(samples), 22050, 16, 1, samples };
	for (i = 0; i < UI_NSOUNDS; i++) {
		for (j = 0; j < LEN(samples); j++) {
			t = (float)j / 22050;
			envelope = (1 - (float)j / LEN(samples)) * MIN(1, t * 200);
			frequency = sound_frequencies[i] * (i == UI_SHOT ? 1 - t * 3 : 1);
			samples[j] = (short)(sinf(6.2831853f * frequency * t) * envelope * envelope * 8000);
		}
		sounds[i] = LoadSoundFromWave(wave);
		n_sounds = i + 1;
		if (!IsSoundValid(sounds[i])) {
			close_audio();
			weprintf("cannot load sounds; continuing without audio");
			return;
		}
	}
	audio = 1;
}

static Color
rgb_color(unsigned rgb)
{
	Color color;

	color = (Color){ (unsigned char)(rgb >> 16), (unsigned char)(rgb >> 8),
	    (unsigned char)rgb, 255 };
	return color;
}

void
ui_open(const char *title)
{
	const char *error;

	error = "cannot initialize the graphics window";
	SetTraceLogLevel(LOG_WARNING);
	SetConfigFlags(FLAG_WINDOW_RESIZABLE | FLAG_WINDOW_HIGHDPI);
	InitWindow(WIDTH, HEIGHT, title);
	if (!IsWindowReady())
		goto fail;
	SetExitKey(KEY_NULL);
	SetTargetFPS(60);
	SetWindowMinSize(640, 480);
	error = "cannot create the drawing surface";
	if (!resize_canvas())
		goto fail;
	open_audio();
	return;
fail:
	ui_close();
	eprintf("%s", error);
}

void
ui_close(void)
{
	RenderTexture2D previous;

	previous = canvas;
	canvas = (RenderTexture2D){ 0 };
	close_audio();
	if (previous.id)
		UnloadRenderTexture(previous);
	if (IsWindowReady())
		CloseWindow();
	window_resolution = NRESOLUTIONS;
}

unsigned
ui_caps(void)
{
	unsigned caps;

	caps = UI_DISPLAY | UI_VSYNC;
	if (audio)
		caps |= UI_AUDIO;
	return caps;
}

void
ui_configure(const struct Options *o)
{
	const struct Resolution *r;
	int fullscreen;

	r = &resolutions[o->resolution];
	fullscreen = IsWindowState(FLAG_BORDERLESS_WINDOWED_MODE);
	if (o->fullscreen != (unsigned)fullscreen)
		ToggleBorderlessWindowed();
	if (!o->fullscreen && (fullscreen || window_resolution != o->resolution)) {
		SetWindowSize((int)r->width, (int)r->height);
		window_resolution = o->resolution;
	}
	if (o->vsync)
		SetWindowState(FLAG_VSYNC_HINT);
	else
		ClearWindowState(FLAG_VSYNC_HINT);
	SetTargetFPS((int)o->fps);
	volume = o->volume;
	if (audio)
		SetMasterVolume((float)volume / 100);
	viewport();
}

void
ui_sound(unsigned kind)
{
	if (audio && volume && kind < UI_NSOUNDS)
		PlaySound(sounds[kind]);
}

void
ui_poll(struct Input *in)
{
	int key;
	int used;

	viewport();
	in->mx = (int)floorf((GetMouseX() * window_dpi.x - offset_x) / scale);
	in->my = (int)floorf((GetMouseY() * window_dpi.y - offset_y) / scale);
	in->click = IsMouseButtonPressed(MOUSE_BUTTON_LEFT);
	in->right = IsMouseButtonPressed(MOUSE_BUTTON_RIGHT);
	in->wheel = GetMouseWheelMove();
	in->quit = WindowShouldClose();
	in->key = 0;
	used = 0;
	in->text[0] = '\0';
	while ((key = GetCharPressed())) {
		in->key = key;
		if (key >= 32 && key <= 126 && used < (int)sizeof(in->text) - 1)
			in->text[used++] = (char)key;
	}
	in->text[used] = '\0';
	if (IsKeyPressed(KEY_ESCAPE))
		in->key = UI_ESC;
	if (IsKeyPressed(KEY_ENTER))
		in->key = UI_ENTER;
	if (IsKeyPressed(KEY_DELETE) || IsKeyPressedRepeat(KEY_DELETE))
		in->key = UI_DELETE;
	if (IsKeyPressed(KEY_BACKSPACE) || IsKeyPressedRepeat(KEY_BACKSPACE))
		in->key = UI_BACKSPACE;
	if (IsKeyPressed(KEY_TAB))
		in->key = UI_TAB;
	if (IsKeyPressed(KEY_UP))
		in->key = UI_UP;
	if (IsKeyPressed(KEY_DOWN))
		in->key = UI_DOWN;
	if (IsKeyPressed(KEY_LEFT) || IsKeyPressedRepeat(KEY_LEFT))
		in->key = UI_LEFT;
	if (IsKeyPressed(KEY_RIGHT) || IsKeyPressedRepeat(KEY_RIGHT))
		in->key = UI_RIGHT;
	if (IsKeyPressed(KEY_HOME))
		in->key = UI_HOME;
	if (IsKeyPressed(KEY_END))
		in->key = UI_END;
	if (IsKeyPressed(KEY_F11))
		in->key = UI_FULLSCREEN;
}

double
ui_time(void)
{
	return GetTime();
}

void
ui_begin(unsigned rgb)
{
	Camera2D camera;

	viewport();
	if (!resize_canvas()) {
		ui_close();
		eprintf("cannot create the drawing surface");
	}
	BeginTextureMode(canvas);
	ClearBackground(rgb_color(rgb));
	camera = (Camera2D){
		.offset = { (float)offset_x, (float)offset_y },
		.zoom = scale
	};
	BeginMode2D(camera);
}

void
ui_end(void)
{
	Rectangle source;
	Rectangle destination;

	source = (Rectangle){ 0, 0, (float)canvas.texture.width, -(float)canvas.texture.height };
	destination = (Rectangle){ 0, 0,
		canvas.texture.width / window_dpi.x, canvas.texture.height / window_dpi.y };
	EndMode2D();
	EndTextureMode();
	BeginDrawing();
	ClearBackground((Color){ 8, 13, 23, 255 });
	DrawTexturePro(canvas.texture, source, destination, (Vector2){ 0, 0 }, 0, WHITE);
	EndDrawing();
}

void
ui_rect(int x, int y, int w, int h, unsigned rgb)
{
	DrawRectangle(x, y, w, h, rgb_color(rgb));
}

void
ui_line(int x1, int y1, int x2, int y2, int width, unsigned rgb)
{
	Vector2 start;
	Vector2 end;

	start = (Vector2){ (float)x1, (float)y1 };
	end = (Vector2){ (float)x2, (float)y2 };
	DrawLineEx(start, end, (float)width, rgb_color(rgb));
}

void
ui_circle(int x, int y, int radius, unsigned rgb)
{
	DrawCircle(x, y, (float)radius, rgb_color(rgb));
}

void
ui_text(int x, int y, int size, unsigned rgb, const char *s)
{
	DrawText(s, x, y, size, rgb_color(rgb));
}

int
ui_text_width(int size, const char *s)
{
	return MeasureText(s, size);
}
