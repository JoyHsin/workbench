#!/bin/bash
set -eu
cd "$(dirname "$0")/.."
output_dir="${WORKBENCH_TEACHER_OUTPUT_DIR:-$PWD}"
node build.mjs
cd windows
lucide_package=$(node -p 'require.resolve("lucide/package.json")')
cp "$(dirname "$lucide_package")/LICENSE" app/LUCIDE-LICENSE

electron_zip=electron-v45.8.2-win32-x64.zip
cache_dir="$PWD/cache"
if [ ! -f "$cache_dir/$electron_zip" ] || [ ! -x "$cache_dir/go-winres" ]; then
  legacy_cache_dir="$PWD/../../../windows/cache"
  if [ -f "$legacy_cache_dir/$electron_zip" ] && [ -x "$legacy_cache_dir/go-winres" ]; then
    cache_dir="$legacy_cache_dir"
  fi
fi
python3 - "$cache_dir/$electron_zip" <<'PY'
from zipfile import ZipFile,ZIP_DEFLATED
from pathlib import Path
import hashlib
import sys
src=Path(sys.argv[1])
assert hashlib.sha256(src.read_bytes()).hexdigest()=='995589212d0daceb6e37e828dcc565765c343aba9bf2b7acbc4f912c8b1be3b3'
with ZipFile(src) as original,ZipFile('launcher/runtime.zip','w',ZIP_DEFLATED,compresslevel=6) as z:
 for name in original.namelist():
  if name=='resources/default_app.asar':continue
  if name.startswith('locales/') and name not in ['locales/en-US.pak','locales/zh-CN.pak','locales/zh-TW.pak']:continue
  z.writestr('TeacherDesk.exe' if name=='electron.exe' else name,original.read(name))
 for name in ['desk.html','main.cjs','preload.cjs','storage.cjs','package.json','icon.png','LUCIDE-LICENSE']:
  z.write('app/'+name,'resources/app/'+name)
PY
cd launcher
"$cache_dir/go-winres" simply --arch amd64 --manifest gui --icon ../app/icon.png --product-name 教师工作台 --file-description 教师工作台 --file-version 1.0.0 --product-version 1.0.0
GOARCH=amd64 GOOS=windows CGO_ENABLED=0 go build -trimpath -ldflags="-s -w -H=windowsgui" -o "$output_dir/TeacherDesk-Windows-x64.exe" .
go test -v
