#ifndef OPTIONS_H
#define OPTIONS_H

enum { NRESOLUTIONS = 7 };

struct Resolution {
	unsigned width, height;
};

struct Options {
	unsigned resolution, fullscreen, vsync, fps, volume, motion, speed, automatic;
	char username[25];
};

extern const struct Resolution resolutions[NRESOLUTIONS];

void options_default(struct Options *);
int options_load(struct Options *, const char *);
int options_save(const struct Options *, const char *);

#endif
