// Build the map component's border data from Natural Earth (public domain).
// Usage: node tools/build_geo.mjs <dir with Natural Earth geojson files>
// Files (github.com/nvkelso/natural-earth-vector, folder geojson/):
//   ne_50m_admin_0_countries, ne_50m_admin_1_states_provinces,
//   ne_50m_rivers_lake_centerlines, ne_50m_lakes
// Output: remotion/src/map/data/ne50.topo.json (countries, provinces, rivers, lakes)
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {topology} from 'topojson-server';
import {presimplify, simplify, quantile} from 'topojson-simplify';

const src = process.argv[2];
const here = path.dirname(fileURLToPath(import.meta.url));
const read = (n) => JSON.parse(fs.readFileSync(path.join(src, n + '.geojson'), 'utf8'));
const slim = (fc, pick) => ({type: 'FeatureCollection', features: fc.features.map((f) => ({type: 'Feature', geometry: f.geometry, properties: pick(f.properties)}))});
const P = (p) => ({name: p.NAME_EN || p.name_en || p.NAME || p.name, ru: p.NAME_RU || p.name_ru || undefined});

const countries = slim(read('ne_50m_admin_0_countries'), (p) => ({...P(p), iso: p.ISO_A3 !== '-99' ? p.ISO_A3 : p.ADM0_A3}));
const provinces = slim(read('ne_50m_admin_1_states_provinces'), (p) => ({...P(p), iso: p.iso_3166_2, country: p.adm0_a3}));
const rivers = slim(read('ne_50m_rivers_lake_centerlines'), (p) => ({name: p.name_en || p.name, ru: p.name_ru || undefined}));
const lakes = slim(read('ne_50m_lakes'), (p) => ({name: p.name_en || p.name, ru: p.name_ru || undefined}));

let topo = topology({countries, provinces, rivers, lakes}, 1e5);
topo = presimplify(topo);
topo = simplify(topo, quantile(topo, 0.35));
const out = path.join(here, '../remotion/src/map/data/ne50.topo.json');
fs.writeFileSync(out, JSON.stringify(topo));
console.log('wrote', out, (fs.statSync(out).size / 1024).toFixed(0), 'KB');
