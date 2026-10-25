building
========

From the directory containing config.mk:

    make
    make client
    make server

Each target works from a clean checkout. make server leaves pkg-config
and the client files alone, and links without graphics or audio libraries.
The server has enough to do without learning how to draw a pipe.

clang is the default compiler. The current source uses C99 and explicit
POSIX.1-2008; the rules and piece data use C99 alone. The raylib build
has been checked with 6.2.0. If you use an older version, there's no
guarantees that it'll work.

backends
========

    make client BACKEND=raylib
    make client BACKEND=x11

raylib is the default (and correct) choice. Install its headers, library,
and pkg-config metadata for resizable windows, fullscreen, DPI-aware drawing,
and sound.

x11 is the smaller adapter if you already have Xlib. It needs Xlib
headers and libX11, and uses a fixed 1040 x 760 window with fonts from
the X server. Frame limiting works; audio and display options are absent.
Additionally there's no quality guarantee, it's second class to raylib.

Requesting the client target relinks it. Switching BACKEND therefore
actually switches the executable, even if both sets of objects exist.

configuration
=============

Edit config.mk, or override its variables on the make command line:

    make client CC=cc
    make client PKG_CONFIG=pkgconf
    make client RAYLIB_CFLAGS=-I/opt/raylib/include \
        RAYLIB_LIBS='-L/opt/raylib/lib -lraylib'

C99FLAGS supplies the default language, warning, and optimization flags.
CFLAGS and CPPFLAGS are appended, so environment values work too:

    CFLAGS='-O0 -g' make client
    make client CFLAGS='-Werror -Wdeclaration-after-statement'
    make client C99FLAGS='-std=c99 -O0 -g'

LDFLAGS goes to the linker. Sanitizer builds need matching compiler and
linker flags. Run make clean when changing flags; the Makefile tracks
source and header changes. It cannot remember what you meant yesterday.

POSIXFLAGS supplies -D_POSIX_C_SOURCE=200809L. RAYLIB_CFLAGS,
RAYLIB_LIBS, and X11_LIBS can be supplied directly for a cross build.

These are your default standard Makefile configuration stuff, you can
probably figure it out on your own.

windows build
=============

Windows always uses raylib (because there's no such thing as X11 on DOS).
BACKEND only selects the Linux adapter. You'll need a complete 64-bit MinGW-w64
toolchain and a Windows build of raylib 6.2. Use the same toolchain for raylib
and the game.

Build raylib from its source directory:

    make -C /path/to/raylib/src PLATFORM=PLATFORM_DESKTOP \
        PLATFORM_OS=WINDOWS HOST_PLATFORM_OS=LINUX \
        CC=x86_64-w64-mingw32-gcc AR=x86_64-w64-mingw32-ar \
        RAYLIB_LIBTYPE=STATIC

Put raylib.h in your chosen prefix's include/ and libraylib.a in lib/.
Set WIN_RAYLIB to that prefix, or edit it in config.mk:

    make windows WIN_RAYLIB=/path/to/raylib-windows

This produces client.exe. It links raylib statically, so you can
copy it to Windows without a raylib DLL or an asset scavenger hunt.
It keeps a console for arguments and diagnostics for now. The server
stays on Linux/any POSIX UNIX system. Point the Windows client at it
from the multiplayer menu.

WINCC defaults to x86_64-w64-mingw32-gcc. LLVM-MinGW can be selected too:

    make windows WINCC=/opt/llvm-mingw/bin/x86_64-w64-mingw32-clang \
        WIN_RAYLIB=/path/to/raylib-windows

For LLVM-MinGW, use its clang and ar when building raylib as well.
WINFLAGS, WIN_RAYLIB_CFLAGS and WIN_RAYLIB_LIBS can also be overridden.
The compiler needs its runtime and import libraries, not just headers.

Windows objects use src/*.wo; Linux objects use src/*.o. Switching
platforms leaves both sets available. Run make clean when changing
the compiler or flags within either set. The Makefile still cannot
read minds, unfortunately.

cleaning
========

    make clean

This removes client, server, client.exe, and src/*.o / src/*.wo.
It leaves the source, docs, and saved settings alone. You can copy this
directory out of the larger development workspace and build it by itself.
Pretty self explainatory, but just to restate the obvious.
