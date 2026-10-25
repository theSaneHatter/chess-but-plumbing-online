#include "util.h"

#include <errno.h>
#include <stdarg.h>
#include <stdlib.h>
#include <string.h>

char *argv0;

static void
vmessage(const char *fmt, va_list ap)
{
	int saved;
	size_t n;

	saved = errno;
	fprintf(stderr, "%s: ", argv0 ? argv0 : "cbp");
	vfprintf(stderr, fmt, ap);
	n = strlen(fmt);
	if (n && fmt[n - 1] == ':')
		fprintf(stderr, " %s", strerror(saved));
	if (!n || fmt[n - 1] != '\n')
		fputc('\n', stderr);
}

void
eprintf(const char *fmt, ...)
{
	va_list ap;

	va_start(ap, fmt);
	vmessage(fmt, ap);
	va_end(ap);
	exit(1);
}

void
weprintf(const char *fmt, ...)
{
	va_list ap;

	va_start(ap, fmt);
	vmessage(fmt, ap);
	va_end(ap);
}

int
parse_uint(const char *s, unsigned max, unsigned *out)
{
	unsigned n, digit;

	if (!*s)
		return 0;
	for (n = 0; *s; s++) {
		if (*s < '0' || *s > '9')
			return 0;
		digit = (unsigned)(*s - '0');
		if (digit > max || n > (max - digit) / 10)
			return 0;
		n = n * 10 + digit;
	}
	*out = n;
	return 1;
}

unsigned
estrtonum(const char *s, unsigned min, unsigned max)
{
	unsigned n = 0;

	if (!parse_uint(s, max, &n) || n < min)
		eprintf("invalid number: %s", s);
	return n;
}

size_t
strlcpy(char *dst, const char *src, size_t size)
{
	size_t n;

	n = strlen(src);
	if (size) {
		memcpy(dst, src, MIN(n, size - 1));
		dst[MIN(n, size - 1)] = '\0';
	}
	return n;
}

int
fshut(FILE *fp, const char *name)
{
	int bad;

	bad = ferror(fp);
	if (fclose(fp) == EOF || bad) {
		weprintf("close %s: I/O error", name);
		return 1;
	}
	return 0;
}

int
text_encode(const char *src, char *dst, size_t size)
{
	static const char digits[] = "0123456789abcdef";
	size_t n, i;

	n = strlen(src);
	if (!n)
		return strlcpy(dst, "-", size) < size;
	if (n > (size ? (size - 1) / 2 : 0))
		return 0;
	for (i = 0; i < n; i++) {
		if ((unsigned char)src[i] < 32 || (unsigned char)src[i] > 126)
			return 0;
		dst[i * 2] = digits[(unsigned char)src[i] >> 4];
		dst[i * 2 + 1] = digits[(unsigned char)src[i] & 15];
	}
	dst[n * 2] = '\0';
	return 1;
}

int
text_decode(const char *src, char *dst, size_t size)
{
	static const char digits[] = "0123456789abcdef";
	const char *hi, *lo;
	size_t n, i;
	unsigned value;

	n = strlen(src);
	if (!strcmp(src, "-")) {
		if (!size)
			return 0;
		dst[0] = '\0';
		return 1;
	}
	if (n % 2 || n / 2 >= size)
		return 0;
	for (i = 0; i < n; i += 2) {
		hi = strchr(digits, src[i]);
		lo = strchr(digits, src[i + 1]);
		if (!hi || !lo)
			return 0;
		value = (unsigned)((hi - digits) * 16 + (lo - digits));
		if (value < 32 || value > 126)
			return 0;
		dst[i / 2] = (char)value;
	}
	dst[n / 2] = '\0';
	return 1;
}
