#include "arg.h"
#include "game.h"
#include "net.h"
#include "protocol.h"
#include "util.h"

#include <errno.h>
#include <poll.h>
#include <signal.h>
#include <stdio.h>
#include <string.h>
#include <sys/socket.h>
#include <time.h>
#include <unistd.h>

enum { MAXCLIENTS = 32, MAXROOMS = MAXCLIENTS / 2 };

struct Client {
	struct Peer peer;
	int room, player, bad;
	char name[25];
};

struct Room {
	struct Game game;
	int players[2], private;
	unsigned code;
};

static struct Client clients[MAXCLIENTS];
static struct Room rooms[MAXROOMS];
static volatile sig_atomic_t running = 1;
static unsigned next_code = 1000;

static void
stop(int sig)
{
	(void)sig;
	running = 0;
}

static void
usage(void)
{
	eprintf("usage: %s [-h bind-address] [port]", argv0);
}

static void
message(int i, const char *s)
{
	if (i >= 0 && net_queue(&clients[i].peer, s) < 0)
		clients[i].bad = 1;
}

static void
room_message(int room, const char *s)
{
	message(rooms[room].players[0], s);
	message(rooms[room].players[1], s);
}

static void
snapshot(int room)
{
	char buf[STATE_SIZE];

	if (!game_pack(&rooms[room].game, buf, sizeof(buf)))
		eprintf("state buffer too small");
	room_message(room, buf);
}

static void
names(int room)
{
	char buf[128], first[50], second[50];
	struct Room *r;

	r = &rooms[room];
	text_encode(r->players[0] >= 0 ? clients[r->players[0]].name : "", first, sizeof(first));
	text_encode(r->players[1] >= 0 ? clients[r->players[1]].name : "", second, sizeof(second));
	snprintf(buf, sizeof(buf), "PLAYERS %s %s", first, second);
	room_message(room, buf);
}

static void
drop(int i)
{
	int room, other;

	room = clients[i].room;
	if (room >= 0) {
		other = rooms[room].players[1 - clients[i].player];
		rooms[room].players[clients[i].player] = -1;
		message(other, "LEFT");
		message(other, "WAIT");
		names(room);
	}
	net_close(&clients[i].peer);
	clients[i].room = -1;
	clients[i].bad = 0;
}

static void
join(int i, const char *line)
{
	char mode[8], code[12], encoded[50], extra[2], name[25], buf[128];
	unsigned requested;
	int room, player, private;
	struct Room *r;

	if (clients[i].room >= 0) {
		message(i, "ERR Already in a room");
		return;
	}
	if (sscanf(line, "JOIN %7s %11s %49s %1s", mode, code, encoded, extra) != 3 ||
	    !parse_uint(code, 999999, &requested) ||
	    !text_decode(encoded, name, sizeof(name)) || !name[0]) {
		message(i, "ERR Invalid join request");
		return;
	}
	private = !strcmp(mode, "CREATE");
	room = MAXROOMS;
	if (!strcmp(mode, "ROOM")) {
		for (room = 0; room < MAXROOMS; room++)
			if (rooms[room].code == requested && rooms[room].private &&
			    ((rooms[room].players[0] < 0) != (rooms[room].players[1] < 0)))
				break;
		if (room == MAXROOMS) {
			message(i, "ERR Private room does not exist or is full");
			return;
		}
	} else if (!strcmp(mode, "AUTO")) {
		for (room = 0; room < MAXROOMS; room++)
			if (!rooms[room].private &&
			    ((rooms[room].players[0] < 0) != (rooms[room].players[1] < 0)))
				break;
	} else if (!private) {
		message(i, "ERR Unknown queue mode");
		return;
	}
	if (room == MAXROOMS) {
		for (room = 0; room < MAXROOMS; room++)
			if (rooms[room].players[0] < 0 && rooms[room].players[1] < 0)
				break;
		if (room == MAXROOMS) {
			message(i, "ERR Server rooms are full");
			return;
		}
		rooms[room].private = private;
		rooms[room].code = ++next_code;
		if (next_code >= 999999)
			next_code = 1000;
	}
	r = &rooms[room];
	player = r->players[0] < 0 ? 0 : 1;
	clients[i].room = room;
	clients[i].player = player;
	strlcpy(clients[i].name, name, sizeof(clients[i].name));
	r->players[player] = i;
	snprintf(buf, sizeof(buf), "WELCOME 3 %u %d", r->code, player + 1);
	message(i, buf);
	names(room);
	game_setup(&r->game, 0, (uint32_t)time(NULL) ^ r->code);
	if (r->players[0] >= 0 && r->players[1] >= 0)
		room_message(room, "READY");
	else
		message(i, "WAIT");
	snapshot(room);
}

static void
command(int i, const char *line)
{
	struct Room *r;
	struct Action a;
	const char *error;
	char buf[512], decoded[161];

	if (!strcmp(line, "QUIT")) {
		drop(i);
		return;
	}
	if (!strncmp(line, "JOIN ", 5)) {
		join(i, line);
		return;
	}
	if (clients[i].room < 0) {
		message(i, "ERR Join a room first");
		return;
	}
	r = &rooms[clients[i].room];
	if (!strncmp(line, "CHAT ", 5)) {
		if (!text_decode(line + 5, decoded, sizeof(decoded)) || !decoded[0]) {
			message(i, "ERR Invalid chat message");
			return;
		}
		snprintf(buf, sizeof(buf), "CHAT %d %s", clients[i].player + 1, line + 5);
		room_message(clients[i].room, buf);
		return;
	}
	if (r->players[0] < 0 || r->players[1] < 0) {
		message(i, "ERR Waiting for another player");
		return;
	}
	if (!action_parse(&a, line)) {
		message(i, "ERR Invalid command");
		return;
	}
	error = game_apply(&r->game, (unsigned)clients[i].player + 1, &a);
	if (error) {
		snprintf(buf, sizeof(buf), "ERR %s", error);
		message(i, buf);
	} else {
		message(i, "OK");
		snapshot(clients[i].room);
	}
}

static void
accept_client(int listener)
{
	int fd, i;

	fd = accept(listener, NULL, NULL);
	if (fd < 0)
		return;
	for (i = 0; i < MAXCLIENTS && clients[i].peer.fd >= 0; i++)
		;
	if (i == MAXCLIENTS || net_nonblock(fd) < 0) {
		close(fd);
		return;
	}
	net_init(&clients[i].peer, fd);
	clients[i].room = -1;
	clients[i].bad = 0;
	message(i, "HELLO 3");
}

int
main(int argc, char **argv)
{
	struct pollfd fds[MAXCLIENTS + 1];
	struct sigaction sa = { 0 };
	char line[512];
	const char *host, *port;
	int listener, i, n, status;

	host = "127.0.0.1";
	port = "7777";
	ARGBEGIN {
	case 'h':
		host = EARGF(usage());
		break;
	default:
		usage();
	} ARGEND
	if (argc > 1)
		usage();
	if (argc)
		port = argv[0];
	estrtonum(port, 1, 65535);
	sa.sa_handler = stop;
	sigemptyset(&sa.sa_mask);
	sigaction(SIGINT, &sa, NULL);
	sigaction(SIGTERM, &sa, NULL);
	signal(SIGPIPE, SIG_IGN);
	for (i = 0; i < MAXCLIENTS; i++) {
		net_init(&clients[i].peer, -1);
		clients[i].room = -1;
	}
	for (i = 0; i < MAXROOMS; i++)
		rooms[i].players[0] = rooms[i].players[1] = -1;
	listener = net_listen(host, port);
	if (listener < 0)
		eprintf("cannot listen on %s:%s", host, port);
	printf("cbp: listening on %s:%s\n", host, port);
	fflush(stdout);
	status = 0;
	while (running) {
		fds[0] = (struct pollfd){ listener, POLLIN, 0 };
		for (i = 0; i < MAXCLIENTS; i++)
			fds[i + 1] = (struct pollfd){ clients[i].peer.fd,
			    POLLIN | (clients[i].peer.out_len ? POLLOUT : 0), 0 };
		n = poll(fds, LEN(fds), -1);
		if (n < 0) {
			if (errno == EINTR)
				continue;
			weprintf("poll:");
			status = 1;
			break;
		}
		for (i = 0; i < MAXCLIENTS; i++) {
			if (clients[i].peer.fd < 0)
				continue;
			if (fds[i + 1].revents & (POLLERR | POLLNVAL))
				clients[i].bad = 1;
			if (fds[i + 1].revents & (POLLIN | POLLHUP)) {
				if (net_read(&clients[i].peer) < 0)
					clients[i].bad = 1;
				while (!clients[i].bad && clients[i].peer.fd >= 0 &&
				    (n = net_line(&clients[i].peer, line, sizeof(line))) > 0)
					command(i, line);
				if (n < 0)
					clients[i].bad = 1;
			}
			if (clients[i].peer.fd >= 0 && !clients[i].bad &&
			    net_flush(&clients[i].peer) < 0)
				clients[i].bad = 1;
			if (clients[i].peer.fd >= 0 && clients[i].bad)
				drop(i);
		}
		if (fds[0].revents & POLLIN)
			accept_client(listener);
	}
	for (i = 0; i < MAXCLIENTS; i++)
		net_close(&clients[i].peer);
	close(listener);
	return status | fshut(stdin, "<stdin>") | fshut(stdout, "<stdout>");
}
