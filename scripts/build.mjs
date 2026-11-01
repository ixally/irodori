import { copyFile, cp, mkdir, rm, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const project = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const output = path.resolve(process.argv[2] || path.join(project, 'dist'));
if (output === project || output === path.parse(output).root || project.startsWith(output + path.sep)) {
  throw new Error('Pilih folder output khusus, bukan folder proyek atau induknya.');
}
if (output.startsWith(project + path.sep) && output !== path.join(project, 'dist')) {
  throw new Error('Output di dalam proyek hanya boleh menggunakan folder dist agar source tidak terhapus.');
}
try {
  const existing = await stat(output);
  if (!existing.isDirectory()) throw new Error('Output harus berupa folder.');
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
}

const runtime = [
  'index.html',
  'assets/css/base.css',
  'assets/css/polish.css',
  'assets/css/materials.css',
  'assets/images/ambuy-logo-transparent.png',
  'assets/images/favicon-transparent.png',
  'assets/js/course-data.js',
  'assets/js/starter-data.js',
  'assets/js/quiz-data.js',
  'assets/js/study-app.js',
  'assets/js/kotoba-data.js',
  'assets/js/shokyuu1-kotoba-data.js',
  'assets/js/kotoba.js',
  'assets/js/materials-data.js',
  'assets/js/materials-bab2-data.js',
  'assets/js/materials-bab3-data.js',
  'assets/js/materials-bab4-data.js',
  'assets/js/materials-bab5-data.js',
  'assets/js/materials-bab6-data.js',
  'assets/js/materials-exercises-data.js',
  'assets/js/materials-expansion-data.js',
  'assets/js/materials-furigana.js',
  'assets/js/materials.js',
  'assets/js/interface.js',
  'assets/js/music-player.js',
];
const runtimeDirectories = [
  ...Array.from({ length: 18 }, (_, index) => `assets/materials/nyuumon/bab${index + 1}`),
  ...['s1', 's2'].flatMap(level =>
    Array.from({ length: 18 }, (_, index) => `assets/materials/${level}/bab${index + 1}`)
  ),
];

// Only clear the dedicated generated output after all source assets are confirmed.
for (const relative of runtime) await stat(path.join(project, relative));
for (const relative of runtimeDirectories) await stat(path.join(project, relative));
await rm(output, { recursive: true, force: true });
for (const relative of runtime) {
  const destination = path.join(output, relative);
  await mkdir(path.dirname(destination), { recursive: true });
  await copyFile(path.join(project, relative), destination);
}
for (const relative of runtimeDirectories) {
  const destination = path.join(output, relative);
  await mkdir(path.dirname(destination), { recursive: true });
  await cp(path.join(project, relative), destination, { recursive: true });
}
console.log(`Build selesai: ${output}`);
console.log(`${runtime.length} file runtime + ${runtimeDirectories.length} direktori aset; tidak ada README, source archive, token, atau file tooling.`);
