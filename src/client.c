#include "app.h"
#include "arg.h"
#include "util.h"

#include <stdlib.h>
#include <string.h>

#ifdef _WIN32
#define CONFIG_HOME "LOCALAPPDATA"
#else
#define CONFIG_HOME "XDG_CONFIG_HOME"
#endif

struct AppState app;

static void
usage(void)
{
	eprintf("usage: %s [-l] [-c settings-file] [-n username] [host [port]]", argv0);
}

int
main(int argc, char **argv)
{
	struct Input in = { 0 };
	const char *host, *port, *username, *config, *dir;
	char encoded[50];
	double last, now;
	float dt;
	int local, n;

	local = 0;
	config = NULL;
	options_default(&app.options);
	username = NULL;
	ARGBEGIN {
	case 'l':
		local = 1;
		break;
	case 'c':
		config = EARGF(usage());
		break;
	case 'n':
		username = EARGF(usage());
		break;
	default:
		usage();
	} ARGEND
	if (argc > 2 || (local && argc))
		usage();
	if (config) {
		if (strlcpy(app.config_path, config, sizeof(app.config_path)) >= sizeof(app.config_path))
			eprintf("settings path is too long");
	} else if ((dir = getenv(CONFIG_HOME)) && *dir) {
		n = snprintf(app.config_path, sizeof(app.config_path), "%s/chess-but-plumbing.conf", dir);
		if (n < 0 || n >= (int)sizeof(app.config_path))
			eprintf("settings path is too long; use -c path");
	} else if ((dir = getenv("HOME")) && *dir) {
		n = snprintf(app.config_path, sizeof(app.config_path), "%s/.chess-but-plumbing.conf", dir);
		if (n < 0 || n >= (int)sizeof(app.config_path))
			eprintf("settings path is too long; use -c path");
	}
	if (!options_load(&app.options, app.config_path))
		weprintf("cannot read settings; using defaults");
	host = argc ? argv[0] : "127.0.0.1";
	port = argc > 1 ? argv[1] : "7777";
	if (strlcpy(app.host, host, sizeof(app.host)) >= sizeof(app.host))
		eprintf("server address is too long");
	n = snprintf(app.port, sizeof(app.port), "%u", estrtonum(port, 1, 65535));
	if (n < 0 || n >= (int)sizeof(app.port))
		eprintf("cannot format server port");
	if ((username && strlcpy(app.options.username, username,
	    sizeof(app.options.username)) >= sizeof(app.options.username)) ||
	    !app.options.username[0] || !text_encode(app.options.username, encoded, sizeof(encoded)))
		eprintf("username must contain 1 to 24 printable ASCII characters");
	game_init(&app.game);
	net_init(&app.peer, NET_INVALID);
	app.destination = app.selected = app.hover = app.lesson = app.help_piece = -1;
	app.build = PIPE;
	app.screen = MENU;
	net_start();
	ui_open("Chess But Plumbing");
	ui_configure(&app.options);
	last = app.now = ui_time();
	if (local)
		start_local(-1);
	else if (argc) {
		connect_match("AUTO");
		if (!app.online)
			app.screen = MULTI;
	}
	while (!app.quit) {
		now = ui_time();
		dt = (float)(now - last);
		last = app.now = now;
		ui_poll(&in);
		if (in.quit)
			break;
		network();
		update(dt);
		input(&in);
		draw(&in);
	}
	net_close(&app.peer);
	ui_close();
	return fshut(stdin, "<stdin>") | fshut(stdout, "<stdout>");
}
