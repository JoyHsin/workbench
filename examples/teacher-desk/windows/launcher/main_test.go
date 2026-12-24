package main

import (
	"bytes"
	"os"
	"path/filepath"
	"testing"
)

func TestPrepare(t *testing.T) {
	base := filepath.Join(t.TempDir(), "本地 用户")
	exe, err := prepare(base)
	if err != nil {
		t.Fatal(err)
	}
	again, err := prepare(base)
	if err != nil || again != exe {
		t.Fatal("second launch failed")
	}
	for _, name := range []string{"desk.html", "main.cjs", "storage.cjs", "preload.cjs", "package.json", "icon.png"} {
		src, e := os.ReadFile(filepath.Join("..", "app", name))
		if e != nil {
			t.Fatal(e)
		}
		got, e := os.ReadFile(filepath.Join(filepath.Dir(exe), "resources", "app", name))
		if e != nil || !bytes.Equal(src, got) {
			t.Fatal(name)
		}
	}
}
