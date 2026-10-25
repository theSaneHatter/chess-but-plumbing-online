#include "net.h"
#include "util.h"

#include <errno.h>
#ifndef _WIN32
#include <fcntl.h>
#endif
#include <limits.h>
#ifndef _WIN32
#include <netdb.h>
#include <poll.h>
#include <signal.h>
#endif
#include <stdlib.h>
#include <string.h>

#ifdef _WIN32
#include <winsock2.h>
#include <ws2tcpip.h>
#define socket_close closesocket
#define socket_read(s, b, n) recv((s), (b), (n), 0)
#define socket_write(s, b, n) send((s), (b), (n), 0)
#define BIND_OPTION SO_EXCLUSIVEADDRUSE
#define READ_EVENT POLLRDNORM
#else
#include <sys/socket.h>
#include <unistd.h>
#define socket_close close
#define socket_read read
#define socket_write write
#define BIND_OPTION SO_REUSEADDR
#define READ_EVENT POLLIN
#endif

static int
socket_error(void)
{
#ifdef _WIN32
	int error = WSAGetLastError();

	if (error == WSAEWOULDBLOCK) return EAGAIN;
	if (error == WSAEINPROGRESS) return EINPROGRESS;
	return error == WSAEINTR ? EINTR : EIO;
#else
	return errno;
#endif
}

#ifdef _WIN32
static void
net_stop(void)
{
	WSACleanup();
}
#endif

void
net_start(void)
{
#ifdef _WIN32
	WSADATA data;
	int error;

	if ((error = WSAStartup(MAKEWORD(2, 2), &data)))
		eprintf("cannot initialize Winsock (%d)", error);
	if (atexit(net_stop)) {
		net_stop();
		eprintf("cannot register network cleanup");
	}
#else
	if (signal(SIGPIPE, SIG_IGN) == SIG_ERR)
		eprintf("cannot ignore SIGPIPE:");
#endif
}

int
net_poll(Socket fd, int writing, int timeout)
{
#ifdef _WIN32
	WSAPOLLFD waitfd;
#else
	struct pollfd waitfd;
#endif
	int result;

	waitfd.fd = fd;
	waitfd.events = writing ? POLLOUT : READ_EVENT;
	waitfd.revents = 0;
#ifdef _WIN32
	result = WSAPoll(&waitfd, 1, timeout);
#else
	result = poll(&waitfd, 1, timeout);
#endif
	if (result < 0)
		errno = socket_error();
	return result;
}

int
net_nonblock(Socket fd)
{
#ifdef _WIN32
	u_long mode = 1;

	return ioctlsocket(fd, FIONBIO, &mode);
#else
	int flags;

	flags = fcntl(fd, F_GETFL);
	return flags < 0 ? -1 : fcntl(fd, F_SETFL, flags | O_NONBLOCK);
#endif
}

static Socket
open_socket(const char *host, const char *port, int listening)
{
	struct addrinfo hints = { 0 }, *res, *p;
#ifdef _WIN32
	int len;
#else
	socklen_t len;
#endif
	Socket fd;
	int yes, error, r;

	hints.ai_family = AF_UNSPEC;
	hints.ai_socktype = SOCK_STREAM;
	hints.ai_flags = listening ? AI_PASSIVE : 0;
	r = getaddrinfo(host, port, &hints, &res);
	if (r) {
		weprintf("resolve %s: %s", host ? host : "*", gai_strerror(r));
		return NET_INVALID;
	}
	fd = NET_INVALID;
	for (p = res; p; p = p->ai_next) {
		fd = socket(p->ai_family, p->ai_socktype, p->ai_protocol);
		if (fd == NET_INVALID)
			continue;
		if (net_nonblock(fd) < 0)
			goto next;
		if (listening) {
			yes = 1;
			if (setsockopt(fd, SOL_SOCKET, BIND_OPTION, (const char *)&yes, sizeof(yes)))
				goto next;
			if (!bind(fd, p->ai_addr, p->ai_addrlen) && !listen(fd, 16))
				break;
		} else {
			r = connect(fd, p->ai_addr, p->ai_addrlen);
			if (!r)
				break;
			error = socket_error();
			if (error == EINPROGRESS || error == EAGAIN) {
				len = sizeof(error);
				if (net_poll(fd, 1, 3000) > 0 &&
				    !getsockopt(fd, SOL_SOCKET, SO_ERROR, (char *)&error, &len) && !error)
					break;
			}
		}
	next:
		socket_close(fd);
		fd = NET_INVALID;
	}
	freeaddrinfo(res);
	return fd;
}

Socket
net_listen(const char *host, const char *port)
{
	return open_socket(host, port, 1);
}

Socket
net_connect(const char *host, const char *port)
{
	return open_socket(host, port, 0);
}

void
net_init(struct Peer *p, Socket fd)
{
	memset(p, 0, sizeof(*p));
	p->fd = fd;
}

void
net_close(struct Peer *p)
{
	if (p->fd != NET_INVALID)
		socket_close(p->fd);
	net_init(p, NET_INVALID);
}

// would-block is a pause; net_flush() keeps the unsent suffix
static int
writeall(Socket fd, const void *data, size_t n, size_t *written)
{
	const char *p;
	int r, error, chunk;

	p = data;
	*written = 0;
	while (*written < n) {
		chunk = (int)MIN(n - *written, INT_MAX);
		r = (int)socket_write(fd, p + *written, chunk);
		error = r < 0 ? socket_error() : 0;
		if (r < 0 && error == EINTR)
			continue;
		if (r < 0 && (error == EAGAIN || error == EWOULDBLOCK))
			return 0;
		if (r <= 0)
			return -1;
		*written += (size_t)r;
	}
	return 0;
}

int
net_queue(struct Peer *p, const char *s)
{
	size_t n;

	n = strlen(s);
	if (p->fd == NET_INVALID || n + 1 > sizeof(p->out) - p->out_len)
		return -1;
	memcpy(p->out + p->out_len, s, n);
	p->out_len += n;
	p->out[p->out_len++] = '\n';
	return 0;
}

int
net_flush(struct Peer *p)
{
	size_t n;

	if (!p->out_len)
		return 0;
	if (writeall(p->fd, p->out, p->out_len, &n) < 0)
		return -1;
	p->out_len -= (size_t)n;
	memmove(p->out, p->out + n, p->out_len);
	return 0;
}

int
net_read(struct Peer *p)
{
	int n, error;

	if (p->in_len == sizeof(p->in))
		return -1;
	n = (int)socket_read(p->fd, p->in + p->in_len, (int)(sizeof(p->in) - p->in_len));
	error = n < 0 ? socket_error() : 0;
	if (n < 0 && (error == EAGAIN || error == EWOULDBLOCK || error == EINTR))
		return 0;
	if (n <= 0)
		return -1;
	if (memchr(p->in + p->in_len, '\0', (size_t)n))
		return -1;
	p->in_len += (size_t)n;
	return 0;
}

int
net_line(struct Peer *p, char *s, size_t size)
{
	char *end;
	size_t n;

	end = memchr(p->in, '\n', p->in_len);
	if (!end)
		return p->in_len == sizeof(p->in) ? -1 : 0;
	n = (size_t)(end - p->in);
	if (n >= size)
		return -1;
	memcpy(s, p->in, n);
	s[n] = '\0';
	p->in_len -= n + 1;
	memmove(p->in, end + 1, p->in_len);
	if (n && s[n - 1] == '\r')
		s[n - 1] = '\0';
	return 1;
}
