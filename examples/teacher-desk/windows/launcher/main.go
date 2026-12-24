package main

import (
	"archive/zip"
	"bytes"
	"crypto/sha256"
	_ "embed"
	"fmt"
	"io"
	"os"
	"os/exec"
	"path/filepath"
)

//go:embed runtime.zip
var payload []byte

func unpack(dir string) error {
	z, err := zip.NewReader(bytes.NewReader(payload), int64(len(payload)))
	if err != nil {
		return err
	}
	for _, f := range z.File {
		if !filepath.IsLocal(f.Name) {
			return fmt.Errorf("无效文件名 %s", f.Name)
		}
		if f.FileInfo().IsDir() {
			continue
		}
		dest := filepath.Join(dir, f.Name)
		if err = os.MkdirAll(filepath.Dir(dest), 0700); err != nil {
			return err
		}
		r, err := f.Open()
		if err != nil {
			return err
		}
		w, err := os.OpenFile(dest, os.O_CREATE|os.O_EXCL|os.O_WRONLY, 0700)
		if err != nil {
			r.Close()
			return err
		}
		_, err = io.Copy(w, r)
		r.Close()
		closeErr := w.Close()
		if err != nil {
			return err
		}
		if closeErr != nil {
			return closeErr
		}
	}
	return nil
}

func prepare(base string) (string, error) {
	hash := sha256.Sum256(payload)
	dir := filepath.Join(base, fmt.Sprintf("runtime-%x", hash[:10]))
	exe := filepath.Join(dir, "TeacherDesk.exe")
	if _, err := os.Stat(exe); err == nil {
		return exe, nil
	}
	if err := os.MkdirAll(base, 0700); err != nil {
		return "", err
	}
	tmp, err := os.MkdirTemp(base, "extract-")
	if err != nil {
		return "", err
	}
	defer os.RemoveAll(tmp)
	if err = unpack(tmp); err != nil {
		return "", err
	}
	if err = os.Rename(tmp, dir); err != nil {
		if _, check := os.Stat(exe); check != nil {
			return "", err
		}
	}
	return exe, nil
}
func launch() error {
	cache, err := os.UserCacheDir()
	if err != nil {
		return err
	}
	exe, err := prepare(filepath.Join(cache, "TeacherDesk"))
	if err != nil {
		return err
	}
	cmd := exec.Command(exe)
	cmd.Dir = filepath.Dir(exe)
	return cmd.Start()
}
