// Generates src/data/land-points.json: evenly spread points on land for the globe.
// Run from the repo root: node scripts/gen-land.mjs (dev only; output is committed).
import { readFileSync, writeFileSync } from 'node:fs';
import { feature } from 'topojson-client';
import { geoContains } from 'd3-geo';
const topo = JSON.parse(readFileSync('node_modules/world-atlas/land-110m.json', 'utf8'));
const land = feature(topo, topo.objects.land);
const N = 16000, out = [];
const golden = Math.PI * (3 - Math.sqrt(5));
for (let i = 0; i < N; i++) {
  const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), t = golden * i;
  const lat = Math.asin(y) * 180 / Math.PI;
  const lon = ((Math.atan2(Math.sin(t) * r, Math.cos(t) * r) * 180 / Math.PI) + 540) % 360 - 180;
  if (lat < -60) continue; // skip Antarctica
  if (geoContains(land, [lon, lat])) out.push(Math.round(lat * 10), Math.round(lon * 10));
}
writeFileSync('src/data/land-points.json', JSON.stringify(out));
console.log(out.length / 2, 'points');
