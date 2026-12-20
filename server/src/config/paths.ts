import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Lokasi relatif ini sama baik dari src/ (dev) maupun dist/ (production).
const here = path.dirname(fileURLToPath(import.meta.url));

export const SERVER_ROOT = path.resolve(here, '../..');
export const MIGRATIONS_DIR = path.join(SERVER_ROOT, 'migrations');
export const SEEDS_DIR = path.join(SERVER_ROOT, 'seeds');
export const CLIENT_DIST = path.resolve(SERVER_ROOT, '../client/dist');
