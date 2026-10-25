#ifndef ARG_H
#define ARG_H

extern char *argv0;

#define ARGBEGIN for (argv0 = *argv, argv++, argc--; \
	argc > 0 && argv[0][0] == '-' && argv[0][1]; argc--, argv++) { \
	char *arg; int arg_done = 0; \
	if (argv[0][1] == '-' && !argv[0][2]) { argv++; argc--; break; } \
	for (arg = &argv[0][1]; *arg && !arg_done; arg++) switch (*arg)
#define ARGEND }
#define EARGF(f) (arg[1] ? (arg_done = 1, &arg[1]) : \
	argc > 1 ? (argc--, *++argv) : ((f), (char *)0))

#endif
