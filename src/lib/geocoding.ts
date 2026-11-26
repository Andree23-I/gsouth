import { CompanyLead, LeadCategory, LeadStatus } from '../types/crm';

export interface GeoCoords {
  lat: number;
  lng: number;
  source: 'preset' | 'cache' | 'nominatim' | 'zone_fallback';
}

export const SALERNO_CENTER: [number, number] = [40.6775, 14.7685];

/**
 * Coordinate reali verificate (OpenStreetMap / Nominatim / Photon) per tutti i 17 lead iniziali di Salerno.
 */
const PRESET_LEAD_COORDS: Record<string, [number, number]> = {
  'lead-1': [40.6402024, 14.8349214], // Carminuccio a Mariconda - Via Tommaso Prudenza, 13
  'lead-2': [40.6809489, 14.7595156], // Hostaria il Brigante - Via Fratelli Linguiti, 4
  'lead-3': [40.6797480, 14.7608295], // Ristorante Cicirinella - Via Antonio Genovesi, 28
  'lead-4': [40.6791172, 14.7590481], // Osteria dei Mercanti - Via dei Mercanti, 83/85
  'lead-5': [40.6791934, 14.7543456], // Donna Margherita - Via Roma, 282/284
  'lead-6': [40.6685231, 14.8008847], // La Pizza di Aniello Mansi - Via Stanislao De Crescenzo
  'lead-7': [40.6799500, 14.7573500], // Ristorante Il Gozzo - Largo Conservatorio Vecchio, 5
  'lead-8': [40.6409045, 14.8818819], // Christian D'Ambrosio - Pontecagnano Faiano
  'lead-9': [40.6810792, 14.7734304], // Foto Attualità - Via Nizza, 113/115
  'lead-10': [40.6686413, 14.7885139], // Gianluca Esposito - Via Generale Germano Ricciardi, 10 (Torrione)
  'lead-11': [40.6774772, 14.7654080], // Morfuco Barber Shop - Corso Vittorio Emanuele, Trav. Bove 6
  'lead-12': [40.6816179, 14.7607637], // Iris Estetica - Via Sant'Eremita, 23
  'lead-13': [40.6633147, 14.7945714], // Beauty Image - Via Madonna di Fatima, 21 (Pastena)
  'lead-14': [40.6538608, 14.8195654], // Sport & Rehab - Via Sabato Visco, 20
  'lead-15': [40.6775800, 14.7637500], // Dott. Venanzio Signorino - Corso Vittorio Emanuele, 203
  'lead-16': [40.6641536, 14.8025985], // CrossFit Salerno - Via Rocco Cocchia, 46/62
  'lead-17': [40.6838912, 14.7718317], // WarmUp CrossFit - Via San Giovanni Bosco, 48/50
};

const ZONE_FALLBACK_COORDS: Array<{ keywords: string[]; coords: [number, number] }> = [
  { keywords: ['duomo', 'mercanti', 'linguiti', 'genovesi', 'conservatorio', 'sant\'eremita', 'centro storico'], coords: [40.6798, 14.7592] },
  { keywords: ['villa comunale', 'lungomare', 'via roma', 'trieste'], coords: [40.6788, 14.7548] },
  { keywords: ['corso vittorio emanuele', 'corso', 'stazione', 'centro'], coords: [40.6772, 14.7658] },
  { keywords: ['carmine', 'nizza', 'san giovanni bosco', 'cappuccini'], coords: [40.6824, 14.7726] },
  { keywords: ['torrione', 'posidonia', 'mobilio', 'ricciardi'], coords: [40.6686, 14.7885] },
  { keywords: ['pastena', 'fatima', 'de crescenzo'], coords: [40.6645, 14.7965] },
  { keywords: ['mercatello', 'cocchia', 'arbostella'], coords: [40.6641, 14.8026] },
  { keywords: ['mariconda', 'prudenza'], coords: [40.6402, 14.8349] },
  { keywords: ['san leonardo', 'zona industriale', 'visco', 'fuorni'], coords: [40.6538, 14.8195] },
  { keywords: ['pontecagnano', 'faiano'], coords: [40.6409, 14.8819] },
  { keywords: ['cava', 'tirreni'], coords: [40.7005, 14.7062] },
  { keywords: ['vietri'], coords: [40.6718, 14.7266] },
  { keywords: ['battipaglia'], coords: [40.6122, 14.9798] },
  { keywords: ['fratte', 'irno'], coords: [40.6952, 14.7798] },
];

const GEO_CACHE_KEY = 'southdv_crm_geo_cache_v2';

function getCache(): Record<string, { lat: number; lng: number }> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(GEO_CACHE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function saveCoordToCache(key: string, lat: number, lng: number): void {
  if (typeof window === 'undefined') return;
  try {
    const cache = getCache();
    cache[key] = { lat, lng };
    localStorage.setItem(GEO_CACHE_KEY, JSON.stringify(cache));
  } catch {
    // Ignore storage quota errors
  }
}

function deterministicJitter(id: string): [number, number] {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = (hash * 31 + id.charCodeAt(i)) | 0;
  }
  const latOffset = (((hash & 0xff) / 255) - 0.5) * 0.0014;
  const lngOffset = ((((hash >> 8) & 0xff) / 255) - 0.5) * 0.0016;
  return [latOffset, lngOffset];
}

export function getInstantLeadCoords(lead: CompanyLead): GeoCoords {
  // 1. Preset exact coords for initial verified Salerno leads (always prioritized)
  if (PRESET_LEAD_COORDS[lead.id]) {
    const [lat, lng] = PRESET_LEAD_COORDS[lead.id];
    return { lat, lng, source: 'preset' };
  }

  // 1b. Match by exact address/name if stored under a regenerated ID
  const nameLower = (lead.name || '').toLowerCase();
  const namePresetMatches: Array<[string, [number, number]]> = [
    ['carminuccio', PRESET_LEAD_COORDS['lead-1']],
    ['brigante', PRESET_LEAD_COORDS['lead-2']],
    ['cicirinella', PRESET_LEAD_COORDS['lead-3']],
    ['osteria dei mercanti', PRESET_LEAD_COORDS['lead-4']],
    ['donna margherita', PRESET_LEAD_COORDS['lead-5']],
    ['aniello mansi', PRESET_LEAD_COORDS['lead-6']],
    ['il gozzo', PRESET_LEAD_COORDS['lead-7']],
    ['d\'ambrosio', PRESET_LEAD_COORDS['lead-8']],
    ['foto attualit', PRESET_LEAD_COORDS['lead-9']],
    ['gianluca esposito', PRESET_LEAD_COORDS['lead-10']],
    ['morfuco', PRESET_LEAD_COORDS['lead-11']],
    ['iris estetica', PRESET_LEAD_COORDS['lead-12']],
    ['beauty image', PRESET_LEAD_COORDS['lead-13']],
    ['sport & rehab', PRESET_LEAD_COORDS['lead-14']],
    ['signorino', PRESET_LEAD_COORDS['lead-15']],
    ['crossfit salerno', PRESET_LEAD_COORDS['lead-16']],
    ['warmup crossfit', PRESET_LEAD_COORDS['lead-17']],
  ];
  for (const [needle, coords] of namePresetMatches) {
    if (nameLower.includes(needle)) {
      return { lat: coords[0], lng: coords[1], source: 'preset' };
    }
  }

  // 2. Check local cache (for discovered or newly geocoded leads)
  const cache = getCache();
  const cacheKey = `${lead.id}::${lead.address}::${lead.zone}`;
  if (cache[lead.id]) {
    return { ...cache[lead.id], source: 'cache' };
  }
  if (cache[cacheKey]) {
    return { ...cache[cacheKey], source: 'cache' };
  }

  // 3. Fallback by street/zone name
  const haystack = `${lead.address} ${lead.zone}`.toLowerCase();
  for (const entry of ZONE_FALLBACK_COORDS) {
    if (entry.keywords.some((kw) => haystack.includes(kw))) {
      const [jLat, jLng] = deterministicJitter(lead.id + lead.name);
      return {
        lat: entry.coords[0] + jLat,
        lng: entry.coords[1] + jLng,
        source: 'zone_fallback',
      };
    }
  }

  // 4. Default Salerno center with slight spread
  const [jLat, jLng] = deterministicJitter(lead.id + lead.name);
  return {
    lat: SALERNO_CENTER[0] + jLat,
    lng: SALERNO_CENTER[1] + jLng,
    source: 'zone_fallback',
  };
}

export async function geocodeLeadWithNominatim(lead: CompanyLead): Promise<GeoCoords | null> {
  if (PRESET_LEAD_COORDS[lead.id]) {
    const [lat, lng] = PRESET_LEAD_COORDS[lead.id];
    return { lat, lng, source: 'preset' };
  }

  const cacheKey = `${lead.id}::${lead.address}::${lead.zone}`;
  const cache = getCache();
  if (cache[lead.id]) return { ...cache[lead.id], source: 'cache' };
  if (cache[cacheKey]) return { ...cache[cacheKey], source: 'cache' };

  const cleanAddress = (lead.address || '').replace(/,\s*\d+\/\d+/, '').trim();
  const zoneClean = (lead.zone || 'Salerno').replace(/\(.*?\)/g, '').trim();
  const query = `${cleanAddress}, ${zoneClean || 'Salerno'}`;

  // 1. Try Photon biased towards Salerno (fast, no strict 1/sec limit)
  try {
    const photonUrl = `https://photon.komoot.io/api/?limit=1&lat=40.6775&lon=14.7685&q=${encodeURIComponent(query)}`;
    const pRes = await fetch(photonUrl);
    if (pRes.ok) {
      const pData = await pRes.json();
      const feat = pData?.features?.[0];
      if (feat?.geometry?.coordinates) {
        const lng = Number(feat.geometry.coordinates[0]);
        const lat = Number(feat.geometry.coordinates[1]);
        // Ensure result is reasonably in Campania/Salerno area (avoid faraway same-street names)
        if (lat > 40.2 && lat < 41.2 && lng > 14.1 && lng < 15.6) {
          saveCoordToCache(lead.id, lat, lng);
          saveCoordToCache(cacheKey, lat, lng);
          return { lat, lng, source: 'nominatim' };
        }
      }
    }
  } catch {
    // Fallback to Nominatim below
  }

  // 2. Try Nominatim bounded to Salerno & Province
  try {
    const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=it&viewbox=14.55,40.78,15.05,40.55&bounded=1&q=${encodeURIComponent(query)}`;
    const res = await fetch(url, {
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) return null;
    const text = await res.text();
    if (!text.trim().startsWith('[')) return null;
    const data = JSON.parse(text);
    if (Array.isArray(data) && data.length > 0) {
      const lat = parseFloat(data[0].lat);
      const lng = parseFloat(data[0].lon);
      if (!Number.isNaN(lat) && !Number.isNaN(lng)) {
        saveCoordToCache(lead.id, lat, lng);
        saveCoordToCache(cacheKey, lat, lng);
        return { lat, lng, source: 'nominatim' };
      }
    }
    return null;
  } catch {
    return null;
  }
}

export function getCategoryVisuals(category: LeadCategory): {
  emoji: string;
  code: string;
  color: string;
  label: string;
} {
  switch (category) {
    case 'Ristorazione & Food':
      return { emoji: 'FD', code: 'FD', color: '#f59e0b', label: 'Food & Ristorazione' };
    case 'Fotografi & Wedding':
      return { emoji: 'PH', code: 'PH', color: '#ec4899', label: 'Fotografi & Wedding' };
    case 'Barber & Beauty':
      return { emoji: 'BB', code: 'BB', color: '#06b6d4', label: 'Barber & Beauty' };
    case 'Salute & Fisioterapia':
      return { emoji: 'MD', code: 'MD', color: '#10b981', label: 'Salute & Fisio' };
    case 'Fitness & CrossFit':
      return { emoji: 'FT', code: 'FT', color: '#f97316', label: 'Fitness & CrossFit' };
    case 'Studi Professionali':
      return { emoji: 'ST', code: 'ST', color: '#60a5fa', label: 'Studi Professionali' };
    default:
      return { emoji: 'AZ', code: 'AZ', color: '#94a3b8', label: 'Altro' };
  }
}

export function getStatusVisuals(status: LeadStatus): {
  label: string;
  ringColor: string;
  badgeClass: string;
} {
  switch (status) {
    case 'da_contattare':
      return {
        label: 'Da Contattare',
        ringColor: '#f59e0b',
        badgeClass: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
      };
    case 'contattato':
      return {
        label: 'Contattato',
        ringColor: '#1c9cf0',
        badgeClass: 'bg-blue-500/20 text-blue-300 border-blue-500/40',
      };
    case 'interessato':
      return {
        label: 'Interessato',
        ringColor: '#06b6d4',
        badgeClass: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40',
      };
    case 'bozza_inviata':
      return {
        label: 'Bozza Inviata',
        ringColor: '#a855f7',
        badgeClass: 'bg-purple-500/20 text-purple-300 border-purple-500/40',
      };
    case 'chiuso':
      return {
        label: 'Chiuso / Vinto',
        ringColor: '#10b981',
        badgeClass: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
      };
    case 'rifiutato':
      return {
        label: 'Rifiutato',
        ringColor: '#f43f5e',
        badgeClass: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
      };
  }
}
