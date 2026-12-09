import { cp, mkdir, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { planSVG, upperPlanSVG } from './model.js';

const root = fileURLToPath(new URL('.', import.meta.url));
const output = path.join(root, 'dist');
const pages = ['index.html', 'styles.css', 'revisao02.css', 'app.js', 'explore.js',
  'glass.js', 'model.js', 'scene.js', 'walk.js'];

await rm(output, { recursive: true, force: true });
await mkdir(output);
await Promise.all([
  ...pages.map(name => cp(path.join(root, name), path.join(output, name))),
  cp(path.join(root, 'assets'), path.join(output, 'assets'), { recursive: true }),
]);
await Promise.all([
  writeFile(path.join(output, 'assets', 'planta.svg'), planSVG()),
  writeFile(path.join(output, 'assets', 'planta-superior.svg'), upperPlanSVG()),
]);
