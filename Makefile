.POSIX:

include config.mk

COMMON = src/game.o src/pieces.o src/protocol.o src/net.o src/util.o
APP = src/client.o src/session.o src/play.o src/view.o src/menu.o \
	src/widgets.o src/chat.o src/content.o
CLIENT = $(APP) src/fx.o src/options.o src/ui_$(BACKEND).o
HEADERS = src/arg.h src/app.h src/content.h src/fx.h src/game.h src/net.h \
	src/options.h src/pieces.h src/protocol.h src/ui.h src/util.h
WIN_COMMON = $(COMMON:.o=.wo)
WIN_CLIENT = $(APP:.o=.wo) src/fx.wo src/options.wo src/ui_raylib.wo

.SUFFIXES: .c .o .wo

all: client server

client: $(COMMON) $(CLIENT) FORCE
	@case "$(BACKEND)" in \
	raylib) $(CC) $(LDFLAGS) -o $@ $(CLIENT) $(COMMON) $(RAYLIB_LIBS) -lm ;; \
	x11) $(CC) $(LDFLAGS) -o $@ $(CLIENT) $(COMMON) $(X11_LIBS) -lm ;; \
	*) echo "unknown backend: $(BACKEND)" >&2; exit 1 ;; esac

server: src/server.o $(COMMON)
	$(CC) $(LDFLAGS) -o $@ src/server.o $(COMMON)

src/ui_raylib.o: src/ui_raylib.c $(HEADERS) config.mk
	$(CC) $(POSIXFLAGS) $(CPPFLAGS) $(C99FLAGS) $(CFLAGS) $(RAYLIB_CFLAGS) -c -o $@ src/ui_raylib.c

.c.o:
	$(CC) $(POSIXFLAGS) $(CPPFLAGS) $(C99FLAGS) $(CFLAGS) -c -o $@ $<

$(COMMON) $(APP) src/server.o src/fx.o src/options.o src/ui_x11.o: $(HEADERS) config.mk

windows: client.exe

client.exe: $(WIN_COMMON) $(WIN_CLIENT) FORCE
	$(WINCC) $(LDFLAGS) -static-libgcc -o $@ $(WIN_CLIENT) $(WIN_COMMON) $(WIN_RAYLIB_LIBS) -lws2_32 -lm

src/ui_raylib.wo: src/ui_raylib.c $(HEADERS) config.mk
	$(WINCC) $(WINFLAGS) $(CPPFLAGS) $(C99FLAGS) $(CFLAGS) $(WIN_RAYLIB_CFLAGS) -c -o $@ src/ui_raylib.c

.c.wo:
	$(WINCC) $(WINFLAGS) $(CPPFLAGS) $(C99FLAGS) $(CFLAGS) -c -o $@ $<

$(WIN_COMMON) $(WIN_CLIENT): $(HEADERS) config.mk

clean:
	rm -f client server client.exe src/*.o src/*.wo

FORCE:
