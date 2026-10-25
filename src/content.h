#ifndef CONTENT_H
#define CONTENT_H

#include "game.h"

enum { NLESSONS = 4 };

struct Lesson {
	const char *name;
	const char *tips[7];
	unsigned n_tips;
};

extern const struct Lesson lessons[NLESSONS];
extern const char *const descriptions[NPIECES];
extern const char *const directions[4];

#endif
