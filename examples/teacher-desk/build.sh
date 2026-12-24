#!/bin/bash
set -eu
cd "$(dirname "$0")"
node build.mjs
app="${WORKBENCH_TEACHER_OUTPUT_DIR:-$PWD}/教师工作台.app"
dir="$app/Contents"
mkdir -p "$dir"/{MacOS,Resources}
cp 教师工作台.html "$dir/Resources/desk.html"
cat > "$dir/Info.plist" <<'PLIST'
<?xml version="1.0" encoding="UTF-8"?>
<plist version="1.0"><dict>
<key>CFBundleExecutable</key><string>TeacherDesk</string>
<key>CFBundleIdentifier</key><string>local.hsin.TeacherDesk</string>
<key>CFBundleName</key><string>教师工作台</string>
<key>CFBundleIconFile</key><string>Desk.icns</string>
<key>CFBundlePackageType</key><string>APPL</string>
<key>CFBundleVersion</key><string>1</string>
<key>CFBundleShortVersionString</key><string>1.0</string>
<key>NSHighResolutionCapable</key><true/>
<key>CFBundleDevelopmentRegion</key><string>zh_CN</string>
</dict></plist>
PLIST
if [ -f src/Desk.icns ]; then cp src/Desk.icns "$dir/Resources"; fi
swiftc src/main.swift -o "$dir/MacOS/TeacherDesk"
codesign --force -s - "$app"
