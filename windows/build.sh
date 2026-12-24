#!/bin/bash
set -eu
cd "$(dirname "$0")/.."
export WORKBENCH_TEACHER_OUTPUT_DIR="$PWD"
exec bash examples/teacher-desk/windows/build.sh
