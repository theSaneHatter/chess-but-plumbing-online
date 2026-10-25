#include "options.h"
#include "util.h"

#include <errno.h>
#include <stdio.h>
#include <string.h>

#ifdef _WIN32
#include <windows.h>
#endif

const struct Resolution resolutions[NRESOLUTIONS] = {
	{ 832, 608 }, { 1040, 760 }, { 1280, 720 }, { 1280, 960 },
	{ 1600, 900 }, { 1920, 1080 }, { 2560, 1440 }
};

void
options_default(struct Options *o)
{
	*o = (struct Options){ 1, 0, 1, 60, 40, 1, 1, 0, "Plumber" };
}

int
options_load(struct Options *o, const char *path)
{
	struct Options next;
	FILE *fp;
	char line[128], key[32], value[50], extra[2];
	unsigned n;
	int valid;

	if (!path[0])
		return 1;
	fp = fopen(path, "r");
	if (!fp)
		return errno == ENOENT;
	// parse into a copy so a bad line cannot apply half the file
	next = *o;
	valid = 1;
	while (fgets(line, sizeof(line), fp)) {
		if (line[0] == '#' || line[0] == '\n')
			continue;
		if (sscanf(line, "%31s %49s %1s", key, value, extra) != 2) {
			valid = 0;
			break;
		}
		if (!strcmp(key, "username")) {
			valid = text_decode(value, next.username, sizeof(next.username)) && next.username[0];
			if (!valid)
				break;
			continue;
		}
		if (!parse_uint(value, 9999, &n)) {
			valid = 0;
			break;
		}
		if (!strcmp(key, "resolution") && n < NRESOLUTIONS)
			next.resolution = n;
		else if (!strcmp(key, "fullscreen") && n <= 1)
			next.fullscreen = n;
		else if (!strcmp(key, "vsync") && n <= 1)
			next.vsync = n;
		else if (!strcmp(key, "fps") && (n == 0 || n == 30 || n == 60 || n == 120 || n == 144))
			next.fps = n;
		else if (!strcmp(key, "volume") && n <= 100)
			next.volume = n;
		else if (!strcmp(key, "motion") && n <= 1)
			next.motion = n;
		else if (!strcmp(key, "speed") && n <= 2)
			next.speed = n;
		else if (!strcmp(key, "automatic") && n <= 1)
			next.automatic = n;
		else {
			valid = 0;
			break;
		}
	}
	if (ferror(fp))
		valid = 0;
	if (fshut(fp, path))
		valid = 0;
	if (valid)
		*o = next;
	return valid;
}

int
options_save(const struct Options *o, const char *path)
{
	FILE *fp;
	char temp[544], encoded[50];
	int valid;

	if (!o->username[0] || !text_encode(o->username, encoded, sizeof(encoded)) ||
	    !path[0] || snprintf(temp, sizeof(temp), "%s.tmp", path) >= (int)sizeof(temp))
		return 0;
	fp = fopen(temp, "w");
	if (!fp)
		return 0;
	valid = fprintf(fp,
	    "resolution %u\nfullscreen %u\nvsync %u\nfps %u\nvolume %u\nmotion %u\nspeed %u\nautomatic %u\nusername %s\n",
	    o->resolution, o->fullscreen, o->vsync, o->fps, o->volume,
	    o->motion, o->speed, o->automatic, encoded) > 0;
	if (fshut(fp, temp))
		valid = 0;
	// a failed write must leave the previous settings file intact
	if (valid &&
#ifdef _WIN32
	    MoveFileExA(temp, path, MOVEFILE_REPLACE_EXISTING | MOVEFILE_WRITE_THROUGH))
#else
	    !rename(temp, path))
#endif
		return 1;
	remove(temp);
	return 0;
}
