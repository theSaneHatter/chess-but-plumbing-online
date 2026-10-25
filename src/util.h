#ifndef UTIL_H
#define UTIL_H

#include <stddef.h>
#include <stdio.h>

#define LEN(a) (sizeof(a) / sizeof((a)[0]))
#define MIN(a, b) ((a) < (b) ? (a) : (b))
#define MAX(a, b) ((a) > (b) ? (a) : (b))

extern char *argv0;

void eprintf(const char *, ...);
void weprintf(const char *, ...);
int parse_uint(const char *, unsigned, unsigned *);
unsigned estrtonum(const char *, unsigned, unsigned);
size_t strlcpy(char *, const char *, size_t);
int fshut(FILE *, const char *);
int text_encode(const char *, char *, size_t);
int text_decode(const char *, char *, size_t);

#endif
