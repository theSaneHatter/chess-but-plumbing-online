#ifndef NET_H
#define NET_H

#include <stddef.h>
#include <stdint.h>

// winsock handles may be wider than a posix file descriptor
#ifdef _WIN32
typedef uintptr_t Socket;
#else
typedef int Socket;
#endif
#define NET_INVALID ((Socket)-1)

enum { NET_IN = 8192, NET_OUT = 32768 };

struct Peer {
	Socket fd;
	char in[NET_IN], out[NET_OUT];
	size_t in_len, out_len;
};

void net_start(void);
Socket net_listen(const char *, const char *);
Socket net_connect(const char *, const char *);
int net_nonblock(Socket);
int net_poll(Socket, int, int);
void net_init(struct Peer *, Socket);
void net_close(struct Peer *);
int net_queue(struct Peer *, const char *);
int net_flush(struct Peer *);
int net_read(struct Peer *);
int net_line(struct Peer *, char *, size_t);

#endif
