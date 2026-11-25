import { CompanyLead, LeadCategory, LeadStatus } from '../types/crm';

export interface GeoCoords {
  lat: number;
  lng: number;
  source: 'preset' | 'cache' | 'nominatim' | 'zone_fallback';
}

export const SALERNO_CENTER: [number, number] = [40.6805, 14.7692];

/**
 * Coordinate precise dei lead iniziali di Salerno e delle vie principali
 * così la mappa carica all'istante senza attendere geocoding esterno.
 */
const PRESET_LEAD_COORDS: Record<string, [number, number]> = {
  'lead-1': [40.6669, 14.8012], // Carminuccio a Mariconda - Via Tommaso Prudenza, 13
  'lead-2': [40.6807, 14.7586], // Hostaria il Brigante - Via Fratelli Linguiti, 4 (Duomo)
  'lead-3': [40.6804, 14.7597], // Ristorante Cicirinella - Via Antonio Genovesi, 28
  'lead-4': [40.6798, 14.7576], // Osteria dei Mercanti - Via Mercanti, 83/85
  'lead-5': [40.6776, 14.7591], // Donna Margherita - Via Roma, 282/284
  'lead-6': [40.6645, 14.7924], // La Pizza di Aniello Mansi - Via Stanislao De Crescenzo (Pastena)
  'lead-7': [40.6792, 14.7568], // Ristorante Il Gozzo - Largo Conservatorio Vecchio, 5
  'lead-8': [40.6485, 14.8555], // Christian D'Ambrosio - Salerno / Pontecagnano Faiano
  'lead-9': [40.6828, 14.7726], // Foto Attualità - Via Nizza, 113/115 (Carmine)
  'lead-10': [40.6784, 14.7704], // Gianluca Esposito - Via Generale Germano Ricciardi, 10
  'lead-11': [40.6771, 14.7652], // Morfuco Barber Shop - Corso Vittorio Emanuele, Trav. Bove 6
  'lead-12': [40.6815, 14.7591], // Iris Estetica - Via Sant'Eremita, 23
  'lead-13': [40.6656, 14.7897], // Beauty Image - Via Madonna di Fatima, 21 (Pastena)
  'lead-14': [40.6494, 14.8194], // Sport & Rehab - Via Sabato Visco, 20 (Zona Industriale)
  'lead-15': [40.6759, 14.7695], // Dott. Venanzio Signorino - Corso Vittorio Emanuele, 203
  'lead-16': [40.6612, 14.7972], // CrossFit Salerno - Via Rocco Cocchia, 46/62 (Pastena/Mercatello)
  'lead-17': [40.6836, 14.7699], // WarmUp CrossFit - Via San Giovanni Bosco, 48/50 (Carmine)
};

const ZONE_FALLBACK_COORDS: Array<{ keywords: string[]; coords: [number, number] }> = [
  { keywords: ['duomo', 'mercanti', 'linguiti', 'genovesi', 'conservatorio', 'sant\'eremita', 'centro storico'], coords: [40.6801, 14.7582] },
  { keywords: ['villa comunale', 'lungomare', 'via roma', 'trieste'], coords: [40.6775, 14.7598] },
  { keywords: ['corso vittorio emanuele', 'corso', 'ricciardi', 'stazione', 'centro'], coords: [40.6768, 14.7685] },
  { keywords: ['carmine', 'nizza', 'san giovanni bosco', 'cappuccini'], coords: [40.6833, 14.7712] },
  { keywords: ['torrione', 'posidonia', 'mobilio'], coords: [40.6712, 14.7815] },
  { keywords: ['pastena', 'fatima', 'de crescenzo'], coords: [40.6648, 14.7915] },
  { keywords: ['mercatello', 'cocchia', 'arbostella'], coords: [40.6598, 14.7995] },
  { keywords: ['mariconda', 'prudenza'], coords: [40.6671, 14.8015] },
  { keywords: ['san leonardo', 'zona industriale', 'visco', 'fuorni'], coords: [40.6495, 14.8195] },
  { keywords: ['pontecagnano', 'faiano'], coords: [40.6462, 14.8722] },
  { keywords: ['cava', 'tirreni'], coords: [40.7005, 14.7062] },
  { keywords: ['vietri'], coords: [40.6718, 14.7266] },
  { keywords: ['battipaglia'], coords: [40.6122, 14.9798] },
  { keywords: ['fratte', 'irno'], coords: [40.6952, 14.7798] },
];

const GEO_CACHE_KEY = 'southdv_crm_geo_cache_v1';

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
  const latOffset = (((hash & 0xff) / 255) - 0.5) * 0.0022;
  const lngOffset = ((((hash >> 8) & 0xff) / 255) - 0.5) * 0.0028;
  return [latOffset, lngOffset];
}

export function getInstantLeadCoords(lead: CompanyLead): GeoCoords {
  // 1. Check local cache first (also stores discovered or geocoded coords)
  const cache = getCache();
  const cacheKey = `${lead.id}::${lead.address}::${lead.zone}`;
  if (cache[lead.id]) {
    return { ...cache[lead.id], source: 'cache' };
  }
  if (cache[cacheKey]) {
    return { ...cache[cacheKey], source: 'cache' };
  }

  // 2. Preset exact coords for initial Salerno leads
  if (PRESET_LEAD_COORDS[lead.id]) {
    const [lat, lng] = PRESET_LEAD_COORDS[lead.id];
    return { lat, lng, source: 'preset' };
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
  const cacheKey = `${lead.id}::${lead.address}::${lead.zone}`;
  const cache = getCache();
  if (cache[lead.id]) return { ...cache[lead.id], source: 'cache' };
  if (cache[cacheKey]) return { ...cache[cacheKey], source: 'cache' };

  const cleanAddress = (lead.address || '').replace(/,\s*\d+\/\d+/, '').trim();
  const zoneClean = (lead.zone || 'Salerno').replace(/\(.*?\)/g, '').trim();
  const query = `${cleanAddress}, ${zoneClean || 'Salerno'}, Italia`;

  try {
    const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=it&q=${encodeURIComponent(query)}`;
    const res = await fetch(url, {
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) return null;
    const data = await res.json();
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
  color: string;
  label: string;
} {
  switch (category) {
    case 'Ristorazione & Food':
      return { emoji: '🍕', color: '#f97316', label: 'Food & Ristorazione' };
    case 'Fotografi & Wedding':
      return { emoji: '📸', color: '#ec4899', label: 'Fotografi & Wedding' };
    case 'Barber & Beauty':
      return { emoji: '💈', color: '#a855f7', label: 'Barber & Beauty' };
    case 'Salute & Fisioterapia':
      return { emoji: '🩺', color: '#06b6d4', label: 'Salute & Fisio' };
    case 'Fitness & CrossFit':
      return { emoji: '🏋️', color: '#eab308', label: 'Fitness & CrossFit' };
    case 'Studi Professionali':
      return { emoji: '💼', color: '#3b82f6', label: 'Studi Professionali' };
    default:
      return { emoji: '📍', color: '#94a3b8', label: 'Altro' };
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
