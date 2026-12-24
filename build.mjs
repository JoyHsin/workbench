import {fileURLToPath} from 'node:url'

process.env.WORKBENCH_TEACHER_OUTPUT_DIR = fileURLToPath(new URL('.', import.meta.url))
await import('./examples/teacher-desk/build.mjs')
