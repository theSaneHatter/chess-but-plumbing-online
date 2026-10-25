CC = clang
PKG_CONFIG = pkg-config
BACKEND = raylib

C99FLAGS = -std=c99 -Wall -Wextra -Wpedantic -O2
POSIXFLAGS = -D_POSIX_C_SOURCE=200809L
RAYLIB_CFLAGS = `$(PKG_CONFIG) --cflags raylib`
RAYLIB_LIBS = `$(PKG_CONFIG) --libs raylib`
X11_LIBS = -lX11

WINCC = x86_64-w64-mingw32-gcc
WIN_RAYLIB = /opt/raylib-windows
WINFLAGS = -DWIN32_LEAN_AND_MEAN -DNOMINMAX -D_WIN32_WINNT=0x0601
WIN_RAYLIB_CFLAGS = -I"$(WIN_RAYLIB)/include"
WIN_RAYLIB_LIBS = "$(WIN_RAYLIB)/lib/libraylib.a" -lopengl32 -lgdi32 -lwinmm
