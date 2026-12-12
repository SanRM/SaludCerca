export type GeoCoord = { latitude: number; longitude: number };

const NOMINATIM = 'https://nominatim.openstreetmap.org/search';
const UA = 'SaludCerca/1.0 (github.com/SanRM/SaludCerca)';

// Simple in-memory cache to avoid re-geocoding the same address
const cache = new Map<string, GeoCoord | null>();

export async function geocodificarDireccion(direccion: string): Promise<GeoCoord | null> {
  const key = direccion.toLowerCase().trim();
  if (cache.has(key)) return cache.get(key) ?? null;

  try {
    const q = encodeURIComponent(`${direccion}, Bogotá, Colombia`);
    const res = await fetch(`${NOMINATIM}?q=${q}&format=json&limit=1&countrycodes=co`, {
      headers: { 'User-Agent': UA },
    });
    if (!res.ok) {
      cache.set(key, null);
      return null;
    }
    const data = await res.json();
    if (!data.length) {
      cache.set(key, null);
      return null;
    }
    const coord: GeoCoord = {
      latitude: parseFloat(data[0].lat),
      longitude: parseFloat(data[0].lon),
    };
    cache.set(key, coord);
    return coord;
  } catch {
    cache.set(key, null);
    return null;
  }
}
