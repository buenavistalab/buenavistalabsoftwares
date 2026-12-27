// Writes one still of the landscape as a PPM, for the share image.
import { paint } from './vista.js';
const cols = 240, rows = 126, rgba = new Uint8Array(cols * rows * 4);
paint(rgba, cols, rows, 20);
const rgb = Buffer.alloc(cols * rows * 3);
for (let i = 0; i < cols * rows; i++) for (let k = 0; k < 3; k++) rgb[i * 3 + k] = rgba[i * 4 + k];
process.stdout.write(Buffer.concat([Buffer.from(`P6 ${cols} ${rows} 255\n`), rgb]));
