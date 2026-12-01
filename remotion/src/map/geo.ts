// Natural Earth 1:50m borders (public domain), packed by tools/build_geo.mjs.
import {feature} from 'topojson-client';
import {geoArea} from 'd3-geo';
import topo from './data/ne50.topo.json';

export type GeoFeature = {type: 'Feature'; geometry: any; properties: {name: string; ru?: string; iso?: string; country?: string}};
type SetName = 'countries' | 'provinces' | 'rivers' | 'lakes';

// d3-geo wants clockwise outer rings; flip any polygon that came in the other way (it would cover the globe)
const fix = (f: GeoFeature): GeoFeature => {
  const g = f.geometry;
  if (!g || (g.type !== 'Polygon' && g.type !== 'MultiPolygon')) return f;
  const polys = g.type === 'Polygon' ? [g.coordinates] : g.coordinates;
  const fixed = polys.map((rings: any) => (geoArea({type: 'Polygon', coordinates: rings} as any) > 2 * Math.PI ? rings.map((r: any) => [...r].reverse()) : rings));
  return {...f, geometry: {type: g.type, coordinates: g.type === 'Polygon' ? fixed[0] : fixed}};
};

const load = (k: SetName): GeoFeature[] => ((feature(topo as any, (topo as any).objects[k]) as any).features as GeoFeature[]).map(fix);

export const FEATURES: Record<SetName, GeoFeature[]> = {
  countries: load('countries'), provinces: load('provinces'), rivers: load('rivers'), lakes: load('lakes'),
};

const norm = (s?: string) => (s ?? '').toLowerCase().replace(/ё/g, 'е').trim();

// Match by English name, Russian name or ISO code (RUS, RU-SA). Several river segments share one name.
export const findFeatures = (set: string, names: string[]): GeoFeature[] => {
  const pool = FEATURES[set as SetName] ?? [];
  const want = names.map(norm);
  const hits = pool.filter((f) => [f.properties.name, f.properties.ru, f.properties.iso].some((v) => v && want.includes(norm(v))));
  if (hits.length === 0) console.warn(`map: nothing found in ${set} for ${names.join(', ')}`);
  return hits;
};
