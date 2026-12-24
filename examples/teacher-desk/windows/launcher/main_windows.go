package main

import (
	"syscall"
	"unsafe"
)

func main() {
	if err := launch(); err != nil {
		message, _ := syscall.UTF16PtrFromString("无法启动教师工作台，请检查磁盘空间和文件权限。\n" + err.Error())
		title, _ := syscall.UTF16PtrFromString("教师工作台")
		syscall.NewLazyDLL("user32.dll").NewProc("MessageBoxW").Call(0, uintptr(unsafe.Pointer(message)), uintptr(unsafe.Pointer(title)), 16)
	}
}
