import { NextRequest, NextResponse } from 'next/server';
import { LeadCategory, OnlinePresenceType } from '../../../types/crm';

export interface DiscoveredBusiness {
  tempId: string;
  name: string;
  category: LeadCategory;
  osmSubType: string;
  address: string;
  zone: string;
  phone: string;
  mobile: string;
  email: string;
  instagram: string;
  facebook: string;
  website: string;
  hasOwnWebsite: boolean;
  currentOnlinePresence: string;
  presenceType: OnlinePresenceType;
  painPoint: string;
  hook: string;
  suggestedPlan: string;
  estimatedValue: number;
  lat: number;
  lng: number;
  rating?: number;
  userRatingCount?: number;
  googleMapsUri?: string;
  sourceEngine?: 'google' | 'tomtom' | 'osm';
}

const OVERPASS_ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.private.coffee/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
];

const PHOTON_TAGS_BY_CATEGORY: Record<LeadCategory, Array<{ tag: string; subType: string }>> = {
  'Ristorazione & Food': [
    { tag: 'amenity:restaurant', subType: 'Ristorante / Pizzeria' },
    { tag: 'amenity:fast_food', subType: 'Rosticceria / Street Food' },
    { tag: 'amenity:cafe', subType: 'Bar / Pasticceria' },
  ],
  'Fotografi & Wedding': [
    { tag: 'shop:photo', subType: 'Studio Fotografico' },
    { tag: 'craft:photographer', subType: 'Fotografo' },
  ],
  'Barber & Beauty': [
    { tag: 'shop:hairdresser', subType: 'Parrucchiere / Barber' },
    { tag: 'shop:beauty', subType: 'Centro Estetico' },
  ],
  'Salute & Fisioterapia': [
    { tag: 'healthcare:physiotherapist', subType: 'Fisioterapia / Osteopatia' },
    { tag: 'amenity:dentist', subType: 'Studio Dentistico' },
    { tag: 'amenity:doctors', subType: 'Studio Medico' },
  ],
  'Fitness & CrossFit': [
    { tag: 'leisure:fitness_centre', subType: 'Palestra / Fitness' },
    { tag: 'leisure:sports_centre', subType: 'Centro Sportivo' },
  ],
  'Studi Professionali': [
    { tag: 'office:lawyer', subType: 'Studio Legale' },
    { tag: 'office:accountant', subType: 'Studio Commercialista' },
    { tag: 'office:estate_agent', subType: 'Agenzia Immobiliare' },
  ],
  Altro: [
    { tag: 'shop:bakery', subType: 'Panificio / Pasticceria' },
    { tag: 'shop:florist', subType: 'Fioraio / Wedding' },
  ],
};

const GOOGLE_QUERIES_BY_CATEGORY: Record<LeadCategory, { query: string; subType: string }> = {
  'Ristorazione & Food': { query: 'ristorante pizzeria trattoria', subType: 'Ristorazione / Pizzeria' },
  'Fotografi & Wedding': { query: 'fotografo studio fotografico matrimoni', subType: 'Studio Fotografico' },
  'Barber & Beauty': { query: 'barbiere parrucchiere centro estetico', subType: 'Barber & Beauty' },
  'Salute & Fisioterapia': { query: 'fisioterapista osteopata studio medico dentista', subType: 'Salute & Fisioterapia' },
  'Fitness & CrossFit': { query: 'palestra crossfit centro fitness', subType: 'Palestra / Fitness' },
  'Studi Professionali': { query: 'studio legale commercialista architetto', subType: 'Studio Professionale' },
  Altro: { query: 'attività commerciale negozio', subType: 'Attività Locale' },
};

const TOMTOM_QUERIES_BY_CATEGORY: Record<
  LeadCategory,
  Array<{ type: 'category' | 'poi'; value: string; subType: string }>
> = {
  'Ristorazione & Food': [
    { type: 'category', value: '7315,9376', subType: 'Ristorante / Locale Food' },
    { type: 'poi', value: 'pizzeria', subType: 'Pizzeria' },
  ],
  'Fotografi & Wedding': [
    { type: 'poi', value: 'fotografo', subType: 'Studio Fotografico' },
    { type: 'poi', value: 'foto', subType: 'Studio Foto / Stampa' },
  ],
  'Barber & Beauty': [
    { type: 'poi', value: 'parrucchiere', subType: 'Parrucchiere' },
    { type: 'poi', value: 'barbiere', subType: 'Barber Shop' },
    { type: 'poi', value: 'estetica', subType: 'Centro Estetico' },
  ],
  'Salute & Fisioterapia': [
    { type: 'category', value: '9663,9373,9374', subType: 'Salute / Studio Medico' },
    { type: 'poi', value: 'fisioterapia', subType: 'Fisioterapia / Osteopatia' },
  ],
  'Fitness & CrossFit': [
    { type: 'category', value: '7320', subType: 'Palestra / Centro Sportivo' },
    { type: 'poi', value: 'palestra', subType: 'Palestra / Fitness' },
  ],
  'Studi Professionali': [
    { type: 'poi', value: 'avvocato', subType: 'Studio Legale' },
    { type: 'poi', value: 'commercialista', subType: 'Studio Commercialista' },
  ],
  Altro: [
    { type: 'category', value: '9361', subType: 'Attività Commerciale' },
  ],
};

function normalizeName(str: string): string {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '');
}

function isSocialOnlyUrl(url: string): boolean {
  const lower = url.toLowerCase();
  return (
    lower.includes('facebook.com') ||
    lower.includes('instagram.com') ||
    lower.includes('linktr.ee') ||
    lower.includes('tiktok.com') ||
    lower.includes('thefork') ||
    lower.includes('justeat') ||
    lower.includes('miodottore') ||
    lower.includes('treatwell') ||
    lower.includes('fresha') ||
    lower.includes('matrimonio.com')
  );
}

function isItalianMobile(rawPhone: string): boolean {
  const digits = rawPhone.replace(/[^\d]/g, '');
  return digits.startsWith('3') || digits.startsWith('393');
}

function buildPitchForBusiness(
  name: string,
  category: LeadCategory,
  subType: string,
  zone: string,
  hasOwnWebsite: boolean,
  website: string
): {
  painPoint: string;
  hook: string;
  suggestedPlan: string;
  estimatedValue: number;
} {
  const locationLabel = zone || 'Salerno';
  if (category === 'Ristorazione & Food') {
    return {
      painPoint: hasOwnWebsite
        ? `Sito web esistente (${website}) migliorabile su velocità mobile e menu QR.`
        : 'Nessun sito proprietario o menu QR rapido per prenotazioni e asporto diretto.',
      hook: `${subType} in zona ${locationLabel}. Proporre bozza gratuita con Menu QR veloce (0.3s) e tasto WhatsApp prenotazione senza commissioni.`,
      suggestedPlan: 'Vetrina Ready (599,00€)',
      estimatedValue: 599,
    };
  }
  if (category === 'Fotografi & Wedding') {
    return {
      painPoint: hasOwnWebsite
        ? `Portfolio esistente (${website}) da velocizzare per gallerie ad alta risoluzione.`
        : 'Nessun sito vetrina indipendente per mostrare gallerie wedding e acquisire coppie ad alto budget.',
      hook: `${subType} attivo a ${locationLabel}. Proporre portfolio Next.js ultra-fluido con bozza gratuita in 48h.`,
      suggestedPlan: 'Business Pro (999,00€)',
      estimatedValue: 999,
    };
  }
  if (category === 'Barber & Beauty') {
    return {
      painPoint: hasOwnWebsite
        ? `Presenza web (${website}) migliorabile con listino servizi rapido e booking.`
        : 'Clienti costretti a cercare listini e orari sui social senza un sito chiaro su Google.',
      hook: `${subType} a ${locationLabel}. Landing page con listino prezzi chiaro e tasto 'Prenota su WhatsApp' in 1 tap.`,
      suggestedPlan: 'Vetrina Smart (59,99€/mese)',
      estimatedValue: 719,
    };
  }
  if (category === 'Salute & Fisioterapia') {
    return {
      painPoint: hasOwnWebsite
        ? `Sito sanitario (${website}) migliorabile lato SEO locale e prenotazioni visite.`
        : 'Assenza di sito ufficiale proprio: dipendenza da portali esterni o solo passaparola.',
      hook: `${subType} a ${locationLabel}. Sito autorevole per pazienti privati e SEO locale Google Maps.`,
      suggestedPlan: 'Business Pro (999,00€)',
      estimatedValue: 999,
    };
  }
  if (category === 'Fitness & CrossFit') {
    return {
      painPoint: hasOwnWebsite
        ? `Sito palestra (${website}) da ottimizzare per orari corsi e prove gratuite mobile.`
        : 'Manca una landing dedicata con orari corsi, tariffe e prenotazione prova gratuita immediata.',
      hook: `${subType} in zona ${locationLabel}. Pagina rapida con tabellone orari e bottone 'Prenota Prova Gratuita'.`,
      suggestedPlan: 'Vetrina Ready (599,00€)',
      estimatedValue: 599,
    };
  }
  return {
    painPoint: hasOwnWebsite
      ? `Sito web (${website}) da modernizzare per posizionamento locale e velocità.`
      : `Assenza di vetrina digitale ufficiale per ${name} su Google e mobile.`,
    hook: `${subType} a ${locationLabel}. Proposta bozza gratuita in 7 giorni senza anticipo.`,
    suggestedPlan: 'Vetrina Ready (599,00€)',
    estimatedValue: 599,
  };
}

export type WebsiteFilterMode = 'all' | 'without_website' | 'with_website';

function matchesWebsiteFilter(hasOwnWebsite: boolean, filter: WebsiteFilterMode): boolean {
  if (filter === 'without_website') return !hasOwnWebsite;
  if (filter === 'with_website') return hasOwnWebsite;
  return true;
}

// =========================================================================
// ENGINE 1: GOOGLE PLACES API (NEW) - Real Google Maps Search Engine
// =========================================================================
async function searchWithGooglePlaces(
  apiKey: string,
  categories: LeadCategory[],
  centerLat: number,
  centerLng: number,
  radiusMeters: number,
  cityLabel: string,
  websiteFilter: WebsiteFilterMode,
  existingNames: string[],
  customQuery = ''
): Promise<{ results: DiscoveredBusiness[]; error?: string }> {
  const existingNormalized = new Set(existingNames.map(normalizeName));
  const seenNormalized = new Set<string>();
  const results: DiscoveredBusiness[] = [];

  const targetList = customQuery.trim() ? [categories[0] || ('Altro' as LeadCategory)] : categories.slice(0, 6);

  const tasks = targetList.map(async (cat) => {
    const cfg = GOOGLE_QUERIES_BY_CATEGORY[cat] || GOOGLE_QUERIES_BY_CATEGORY['Altro'];
    const textQuery = customQuery.trim()
      ? `${customQuery.trim()} ${cityLabel || 'Salerno'}`
      : `${cfg.query} ${cityLabel || 'Salerno'}`;

    const res = await fetch('https://places.googleapis.com/v1/places:searchText', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': apiKey,
        'X-Goog-FieldMask':
          'places.id,places.displayName,places.formattedAddress,places.shortFormattedAddress,places.location,places.nationalPhoneNumber,places.internationalPhoneNumber,places.websiteUri,places.googleMapsUri,places.rating,places.userRatingCount,places.primaryTypeDisplayName',
      },
      body: JSON.stringify({
        textQuery,
        languageCode: 'it',
        regionCode: 'IT',
        maxResultCount: 20,
        locationBias: {
          circle: {
            center: { latitude: centerLat, longitude: centerLng },
            radius: Math.min(Math.max(radiusMeters, 500), 50000),
          },
        },
      }),
    });

    const json = await res.json();
    if (!res.ok) {
      throw new Error(json?.error?.message || `Google Places HTTP ${res.status}`);
    }

    return { cat, defaultSubType: cfg.subType, places: json.places || [] };
  });

  const settled = await Promise.allSettled(tasks);
  let firstError = '';

  for (const outcome of settled) {
    if (outcome.status === 'rejected') {
      if (!firstError) firstError = outcome.reason?.message || 'Errore Google Places API';
      continue;
    }

    const { cat, defaultSubType, places } = outcome.value;
    for (const p of places) {
      const rawName = (p.displayName?.text || '').trim();
      if (!rawName) continue;

      const norm = normalizeName(rawName);
      if (!norm || existingNormalized.has(norm) || seenNormalized.has(norm)) continue;

      const lat = p.location?.latitude;
      const lng = p.location?.longitude;
      if (typeof lat !== 'number' || typeof lng !== 'number') continue;

      const websiteRaw = (p.websiteUri || '').trim();
      const socialOnly = websiteRaw ? isSocialOnlyUrl(websiteRaw) : false;
      const hasOwnWebsite = Boolean(websiteRaw && !socialOnly);

      if (!matchesWebsiteFilter(hasOwnWebsite, websiteFilter)) continue;

      seenNormalized.add(norm);

      const rawPhone = (p.nationalPhoneNumber || p.internationalPhoneNumber || '').trim();
      const mobile = isItalianMobile(rawPhone) ? rawPhone : '';
      const subType = p.primaryTypeDisplayName?.text || defaultSubType;
      const fullAddress = p.shortFormattedAddress || p.formattedAddress || cityLabel || 'Salerno';
      const zone = cityLabel || 'Salerno';

      let instagram = '';
      let facebook = '';
      if (websiteRaw.toLowerCase().includes('instagram.com')) instagram = websiteRaw;
      if (websiteRaw.toLowerCase().includes('facebook.com')) facebook = websiteRaw;

      let presenceType: OnlinePresenceType = 'No Site Found';
      let currentOnlinePresence = 'Nessun sito web su Google Maps';
      if (hasOwnWebsite) {
        presenceType = 'Sito Obsoleto / Lento';
        currentOnlinePresence = `Sito rilevato: ${websiteRaw}`;
      } else if (socialOnly) {
        presenceType = 'Social Only';
        currentOnlinePresence = `Solo Social/Portale (${websiteRaw})`;
      }

      const pitch = buildPitchForBusiness(rawName, cat, subType, zone, hasOwnWebsite, websiteRaw);

      results.push({
        tempId: `gmaps-${p.id}`,
        name: rawName,
        category: cat,
        osmSubType: subType,
        address: fullAddress,
        zone,
        phone: rawPhone,
        mobile,
        email: '',
        instagram,
        facebook,
        website: hasOwnWebsite ? websiteRaw : '',
        hasOwnWebsite,
        currentOnlinePresence,
        presenceType,
        painPoint: pitch.painPoint,
        hook: pitch.hook,
        suggestedPlan: pitch.suggestedPlan,
        estimatedValue: pitch.estimatedValue,
        lat,
        lng,
        rating: typeof p.rating === 'number' ? p.rating : undefined,
        userRatingCount: typeof p.userRatingCount === 'number' ? p.userRatingCount : undefined,
        googleMapsUri: p.googleMapsUri,
        sourceEngine: 'google',
      });
    }
  }

  if (results.length === 0 && firstError) {
    return { results: [], error: firstError };
  }

  results.sort((a, b) => {
    if (a.hasOwnWebsite !== b.hasOwnWebsite) return a.hasOwnWebsite ? 1 : -1;
    const aHasPhone = a.mobile || a.phone ? 1 : 0;
    const bHasPhone = b.mobile || b.phone ? 1 : 0;
    if (aHasPhone !== bHasPhone) return bHasPhone - aHasPhone;
    return (b.userRatingCount || 0) - (a.userRatingCount || 0);
  });

  return { results: results.slice(0, 100) };
}

// =========================================================================
// ENGINE 2: FAST FREE OPENSTREETMAP (Parallel Photon osm_tag + Overpass Race)
// =========================================================================
function buildCategorySelectors(category: LeadCategory, lat: number, lng: number, radius: number): string[] {
  const around = `(around:${radius},${lat},${lng})`;
  switch (category) {
    case 'Ristorazione & Food':
      return [`nwr["amenity"~"^(restaurant|fast_food|cafe|pub|bar|ice_cream)$"]["name"]${around};`];
    case 'Fotografi & Wedding':
      return [`nwr["shop"="photo"]["name"]${around};`, `nwr["craft"="photographer"]["name"]${around};`];
    case 'Barber & Beauty':
      return [`nwr["shop"~"^(hairdresser|beauty|cosmetics)$"]["name"]${around};`];
    case 'Salute & Fisioterapia':
      return [
        `nwr["healthcare"~"^(physiotherapist|osteopath|dentist|doctor|clinic)$"]["name"]${around};`,
        `nwr["amenity"~"^(dentist|clinic|doctors)$"]["name"]${around};`,
      ];
    case 'Fitness & CrossFit':
      return [`nwr["leisure"~"^(fitness_centre|sports_centre)$"]["name"]${around};`];
    case 'Studi Professionali':
      return [`nwr["office"~"^(lawyer|accountant|architect|estate_agent|notary)$"]["name"]${around};`];
    default:
      return [`nwr["shop"~"^(hairdresser|beauty|photo|bakery)$"]["name"]${around};`];
  }
}

function classifyOsmTags(
  tags: Record<string, string>,
  fallbackCat: LeadCategory,
  fallbackSub: string
): { category: LeadCategory; subType: string } {
  const amenity = tags.amenity || '';
  const shop = tags.shop || '';
  const healthcare = tags.healthcare || '';
  const leisure = tags.leisure || '';
  const office = tags.office || '';
  const craft = tags.craft || '';

  if (['restaurant', 'fast_food', 'cafe', 'pub', 'bar', 'ice_cream'].includes(amenity)) {
    const labelMap: Record<string, string> = {
      restaurant: tags.cuisine?.includes('pizza') ? 'Pizzeria / Ristorante' : 'Ristorante',
      fast_food: 'Rosticceria / Street Food',
      cafe: 'Bar / Caffetteria',
      pub: 'Pub / Bistrot',
      bar: 'Cocktail Bar',
      ice_cream: 'Gelateria / Pasticceria',
    };
    return { category: 'Ristorazione & Food', subType: labelMap[amenity] || 'Ristorazione' };
  }
  if (shop === 'photo' || craft === 'photographer' || office === 'photographer') {
    return { category: 'Fotografi & Wedding', subType: 'Studio Fotografico' };
  }
  if (['hairdresser', 'beauty', 'cosmetics'].includes(shop) || amenity === 'spa') {
    return {
      category: 'Barber & Beauty',
      subType: shop === 'hairdresser' ? 'Parrucchiere / Barber' : 'Centro Estetico',
    };
  }
  if (healthcare || ['dentist', 'clinic', 'doctors'].includes(amenity)) {
    return {
      category: 'Salute & Fisioterapia',
      subType:
        healthcare === 'physiotherapist' || healthcare === 'osteopath'
          ? 'Fisioterapia / Osteopatia'
          : amenity === 'dentist' || healthcare === 'dentist'
            ? 'Studio Dentistico'
            : 'Studio Medico / Salute',
    };
  }
  if (['fitness_centre', 'sports_centre'].includes(leisure)) {
    return { category: 'Fitness & CrossFit', subType: 'Palestra / Centro Fitness' };
  }
  if (office) {
    return { category: 'Studi Professionali', subType: 'Studio Professionale' };
  }
  return { category: fallbackCat, subType: fallbackSub };
}

async function searchPhotonByTags(
  categories: LeadCategory[],
  centerLat: number,
  centerLng: number,
  radiusMeters: number,
  cityLabel: string,
  customQuery = ''
): Promise<any[]> {
  const degLat = radiusMeters / 111000;
  const degLng = radiusMeters / (111000 * Math.cos((centerLat * Math.PI) / 180));
  const minLat = centerLat - degLat;
  const maxLat = centerLat + degLat;
  const minLng = centerLng - degLng;
  const maxLng = centerLng + degLng;

  const jobs: Array<{ cat: LeadCategory; tag?: string; qText?: string; subType: string }> = [];
  const cityQuery = cityLabel && cityLabel !== 'Zona Mappa' ? cityLabel.split('/')[0].trim() : 'Salerno';

  if (customQuery.trim()) {
    jobs.push({
      cat: categories[0] || 'Altro',
      qText: `${customQuery.trim()} ${cityQuery}`,
      subType: `Ricerca "${customQuery.trim()}"`,
    });
  } else {
    for (const cat of categories.slice(0, 6)) {
      const tagList = PHOTON_TAGS_BY_CATEGORY[cat] || PHOTON_TAGS_BY_CATEGORY['Altro'];
      for (const t of tagList.slice(0, 2)) {
        jobs.push({ cat, tag: t.tag, subType: t.subType });
      }
    }
  }

  const collected: any[] = [];

  await Promise.allSettled(
    jobs.slice(0, 12).map(async (job) => {
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 4500);
        const url = job.qText
          ? `https://photon.komoot.io/api/?limit=35&lat=${centerLat}&lon=${centerLng}&q=${encodeURIComponent(
              job.qText
            )}`
          : `https://photon.komoot.io/api/?limit=30&lat=${centerLat}&lon=${centerLng}&osm_tag=${encodeURIComponent(
              job.tag || 'amenity:restaurant'
            )}&q=${encodeURIComponent(cityQuery)}`;
        const res = await fetch(url, { signal: controller.signal });
        clearTimeout(timer);
        if (!res.ok) return;
        const json = await res.json();
        const features = json.features || [];
        for (const f of features) {
          const coords = f.geometry?.coordinates;
          if (!Array.isArray(coords) || coords.length < 2) continue;
          const lng = Number(coords[0]);
          const lat = Number(coords[1]);
          if (lat < minLat || lat > maxLat || lng < minLng || lng > maxLng) continue;

          const p = f.properties || {};
          if (!p.name) continue;

          const keyTag = p.osm_key;
          const valTag = p.osm_value;
          collected.push({
            type: p.osm_type || 'N',
            id: p.osm_id || `${lat}-${lng}`,
            lat,
            lon: lng,
            tags: {
              name: p.name,
              [keyTag]: valTag,
              'addr:street': p.street || '',
              'addr:housenumber': p.housenumber || '',
              'addr:suburb': p.district || '',
              'addr:city': p.city || cityQuery,
              ...(p.extra || {}),
            },
            _fallbackCategory: job.cat,
            _fallbackSubType: job.subType,
          });
        }
      } catch {
        // ignore single tag error
      }
    })
  );

  return collected;
}

async function raceOverpassMirrors(overpassQuery: string): Promise<any[]> {
  try {
    return await Promise.any(
      OVERPASS_ENDPOINTS.map(async (endpoint) => {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 5000);
        try {
          const res = await fetch(endpoint, {
            method: 'POST',
            headers: {
              Accept: 'application/json',
              'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
              'User-Agent': 'southdv-crm/1.0 (https://southdvstudio.eu)',
            },
            body: `data=${encodeURIComponent(overpassQuery)}`,
            signal: controller.signal,
          });
          clearTimeout(timer);
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          const text = await res.text();
          if (!text.trim().startsWith('{')) throw new Error('Non-JSON Overpass response');
          const json = JSON.parse(text);
          if (!Array.isArray(json.elements) || json.elements.length === 0) {
            throw new Error('Empty Overpass');
          }
          return json.elements;
        } catch (err) {
          clearTimeout(timer);
          throw err;
        }
      })
    );
  } catch {
    return [];
  }
}

// =========================================================================
// ENGINE 1B: TOMTOM SEARCH API v2 (2,500 free req/day, no credit card)
// =========================================================================
async function searchWithTomTom(
  apiKey: string,
  categories: LeadCategory[],
  centerLat: number,
  centerLng: number,
  radiusMeters: number,
  cityLabel: string,
  websiteFilter: WebsiteFilterMode,
  existingNames: string[],
  customQuery = ''
): Promise<{ results: DiscoveredBusiness[]; error?: string }> {
  const existingNormalized = new Set(existingNames.map(normalizeName));
  const seenNormalized = new Set<string>();
  const results: DiscoveredBusiness[] = [];

  const jobs: Array<{ cat: LeadCategory; type: 'category' | 'poi'; value: string; subType: string }> = [];
  if (customQuery.trim()) {
    jobs.push({
      cat: categories[0] || 'Altro',
      type: 'poi',
      value: customQuery.trim(),
      subType: `Ricerca "${customQuery.trim()}"`,
    });
  } else {
    for (const cat of categories.slice(0, 6)) {
      const list = TOMTOM_QUERIES_BY_CATEGORY[cat] || TOMTOM_QUERIES_BY_CATEGORY['Altro'];
      for (const item of list) {
        jobs.push({ cat, type: item.type, value: item.value, subType: item.subType });
      }
    }
  }

  const clampedR = Math.min(Math.max(radiusMeters, 500), 50000);

  const settled = await Promise.allSettled(
    jobs.slice(0, 14).map(async (job) => {
      const url =
        job.type === 'category'
          ? `https://api.tomtom.com/search/2/categorySearch/.json?key=${encodeURIComponent(
              apiKey
            )}&categorySet=${encodeURIComponent(
              job.value
            )}&lat=${centerLat}&lon=${centerLng}&radius=${clampedR}&countrySet=IT&language=it-IT&limit=80`
          : `https://api.tomtom.com/search/2/poiSearch/${encodeURIComponent(
              job.value
            )}.json?key=${encodeURIComponent(
              apiKey
            )}&lat=${centerLat}&lon=${centerLng}&radius=${clampedR}&countrySet=IT&language=it-IT&limit=80`;

      const res = await fetch(url);
      const text = await res.text();
      if (!res.ok) {
        let msg = `TomTom HTTP ${res.status}`;
        try {
          const errJson = JSON.parse(text);
          msg = errJson?.errorText || errJson?.detailedError?.message || msg;
        } catch {
          // keep status
        }
        throw new Error(msg);
      }

      const json = JSON.parse(text);
      return { cat: job.cat, defaultSubType: job.subType, items: json.results || [] };
    })
  );

  let firstError = '';

  for (const outcome of settled) {
    if (outcome.status === 'rejected') {
      if (!firstError) firstError = outcome.reason?.message || 'Errore TomTom Search API';
      continue;
    }

    const { cat, defaultSubType, items } = outcome.value;
    for (const item of items) {
      const poi = item.poi || {};
      const addr = item.address || {};
      const pos = item.position || {};

      const rawName = (poi.name || '').trim();
      if (!rawName) continue;

      const norm = normalizeName(rawName);
      if (!norm || existingNormalized.has(norm) || seenNormalized.has(norm)) continue;

      const lat = typeof pos.lat === 'number' ? pos.lat : Number(pos.lat);
      const lng = typeof pos.lon === 'number' ? pos.lon : Number(pos.lon);
      if (Number.isNaN(lat) || Number.isNaN(lng)) continue;

      const websiteRaw = (poi.url || '').trim();
      const socialOnly = websiteRaw ? isSocialOnlyUrl(websiteRaw) : false;
      const hasOwnWebsite = Boolean(websiteRaw && !socialOnly);

      if (!matchesWebsiteFilter(hasOwnWebsite, websiteFilter)) continue;

      seenNormalized.add(norm);

      const rawPhone = (poi.phone || '').trim();
      const mobile = isItalianMobile(rawPhone) ? rawPhone : '';
      const street = addr.streetName
        ? `${addr.streetName}${addr.streetNumber ? `, ${addr.streetNumber}` : ''}`
        : addr.freeformAddress || cityLabel || 'Salerno';
      const zone =
        addr.municipalitySubdivision || addr.neighbourhood || addr.municipality || cityLabel || 'Salerno';
      const subType =
        Array.isArray(poi.categories) && poi.categories[0] ? poi.categories[0] : defaultSubType;

      let instagram = '';
      let facebook = '';
      if (websiteRaw.toLowerCase().includes('instagram.com')) instagram = websiteRaw;
      if (websiteRaw.toLowerCase().includes('facebook.com')) facebook = websiteRaw;

      let presenceType: OnlinePresenceType = 'No Site Found';
      let currentOnlinePresence = 'Nessun sito web su TomTom';
      if (hasOwnWebsite) {
        presenceType = 'Sito Obsoleto / Lento';
        currentOnlinePresence = `Sito rilevato: ${websiteRaw}`;
      } else if (socialOnly) {
        presenceType = 'Social Only';
        currentOnlinePresence = `Solo Social/Portale (${websiteRaw})`;
      }

      const pitch = buildPitchForBusiness(rawName, cat, subType, zone, hasOwnWebsite, websiteRaw);

      results.push({
        tempId: `tomtom-${item.id || `${lat}-${lng}`}`,
        name: rawName,
        category: cat,
        osmSubType: subType,
        address: street,
        zone,
        phone: rawPhone,
        mobile,
        email: '',
        instagram,
        facebook,
        website: hasOwnWebsite ? websiteRaw : '',
        hasOwnWebsite,
        currentOnlinePresence,
        presenceType,
        painPoint: pitch.painPoint,
        hook: pitch.hook,
        suggestedPlan: pitch.suggestedPlan,
        estimatedValue: pitch.estimatedValue,
        lat,
        lng,
        sourceEngine: 'tomtom',
      });
    }
  }

  if (results.length === 0 && firstError) {
    return { results: [], error: firstError };
  }

  results.sort((a, b) => {
    if (a.hasOwnWebsite !== b.hasOwnWebsite) return a.hasOwnWebsite ? 1 : -1;
    const aHasPhone = a.mobile || a.phone ? 1 : 0;
    const bHasPhone = b.mobile || b.phone ? 1 : 0;
    if (aHasPhone !== bHasPhone) return bHasPhone - aHasPhone;
    return a.name.localeCompare(b.name);
  });

  return { results: results.slice(0, 160) };
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      categories = ['Ristorazione & Food', 'Barber & Beauty'],
      centerLat = 40.6775,
      centerLng = 14.7685,
      radiusMeters = 6000,
      onlyWithoutWebsite = false,
      websiteFilter,
      existingNames = [],
      cityLabel = 'Salerno',
      googleApiKey = '',
      tomtomApiKey = '',
      customQuery = '',
    } = body as {
      categories?: LeadCategory[];
      centerLat?: number;
      centerLng?: number;
      radiusMeters?: number;
      onlyWithoutWebsite?: boolean;
      websiteFilter?: WebsiteFilterMode;
      existingNames?: string[];
      cityLabel?: string;
      googleApiKey?: string;
      tomtomApiKey?: string;
      customQuery?: string;
    };

    const effectiveWebsiteFilter: WebsiteFilterMode =
      websiteFilter === 'without_website' || websiteFilter === 'with_website' || websiteFilter === 'all'
        ? websiteFilter
        : onlyWithoutWebsite
          ? 'without_website'
          : 'all';

    const targetCategories: LeadCategory[] =
      Array.isArray(categories) && categories.length > 0
        ? categories.slice(0, 6)
        : ['Ristorazione & Food', 'Barber & Beauty', 'Salute & Fisioterapia'];

    const clampedRadius = Math.min(Math.max(Number(radiusMeters) || 6000, 500), 25000);

    // 1. TomTom Search API (if TomTom key provided)
    const effectiveTomTomKey =
      (tomtomApiKey || '').trim() ||
      process.env.TOMTOM_API_KEY ||
      process.env.NEXT_PUBLIC_TOMTOM_API_KEY ||
      '';

    if (effectiveTomTomKey) {
      const tRes = await searchWithTomTom(
        effectiveTomTomKey,
        targetCategories,
        Number(centerLat),
        Number(centerLng),
        clampedRadius,
        cityLabel,
        effectiveWebsiteFilter,
        existingNames,
        customQuery
      );

      if (tRes.error && tRes.results.length === 0) {
        return NextResponse.json(
          {
            success: false,
            engine: 'tomtom',
            error: `Errore TomTom Search API: ${tRes.error}`,
            results: [],
          },
          { status: 400 }
        );
      }

      return NextResponse.json({
        success: true,
        engine: 'tomtom',
        count: tRes.results.length,
        results: tRes.results,
      });
    }

    // 2. Google Places API (if Google key provided)
    const effectiveGoogleKey =
      (googleApiKey || '').trim() ||
      process.env.GOOGLE_PLACES_API_KEY ||
      process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ||
      '';

    if (effectiveGoogleKey) {
      const gRes = await searchWithGooglePlaces(
        effectiveGoogleKey,
        targetCategories,
        Number(centerLat),
        Number(centerLng),
        clampedRadius,
        cityLabel,
        effectiveWebsiteFilter,
        existingNames,
        customQuery
      );

      if (gRes.error && gRes.results.length === 0) {
        return NextResponse.json(
          {
            success: false,
            engine: 'google',
            error: `Errore Google Places API: ${gRes.error}`,
            results: [],
          },
          { status: 400 }
        );
      }

      return NextResponse.json({
        success: true,
        engine: 'google',
        count: gRes.results.length,
        results: gRes.results,
      });
    }

    // 2. Otherwise run fast parallel Photon + Overpass race on OpenStreetMap
    const selectors = targetCategories.flatMap((cat) =>
      buildCategorySelectors(cat, Number(centerLat), Number(centerLng), clampedRadius)
    );
    const overpassQuery = `[out:json][timeout:8];(${selectors.join('')});out center 180;`;

    const [overpassElements, photonElements] = await Promise.all([
      customQuery.trim() ? Promise.resolve([]) : raceOverpassMirrors(overpassQuery),
      searchPhotonByTags(
        targetCategories,
        Number(centerLat),
        Number(centerLng),
        clampedRadius,
        cityLabel,
        customQuery
      ),
    ]);

    // Merge Overpass (has richer tags like phone/website) + Photon
    const elements = [...overpassElements, ...photonElements];

    const existingNormalized = new Set(existingNames.map(normalizeName));
    const seenNormalized = new Set<string>();
    const results: DiscoveredBusiness[] = [];

    for (const el of elements) {
      const tags: Record<string, string> = el.tags || {};
      const rawName = (tags.name || '').trim();
      if (!rawName || rawName.length < 2) continue;

      const norm = normalizeName(rawName);
      if (!norm || existingNormalized.has(norm) || seenNormalized.has(norm)) continue;

      const lat = typeof el.lat === 'number' ? el.lat : el.center?.lat;
      const lng = typeof el.lon === 'number' ? el.lon : el.center?.lon;
      if (typeof lat !== 'number' || typeof lng !== 'number') continue;

      const websiteRaw = (tags.website || tags['contact:website'] || tags.url || '').trim();
      const socialUrlIsWebsite = websiteRaw ? isSocialOnlyUrl(websiteRaw) : false;
      const hasOwnWebsite = Boolean(websiteRaw && !socialUrlIsWebsite);

      if (!matchesWebsiteFilter(hasOwnWebsite, effectiveWebsiteFilter)) continue;

      seenNormalized.add(norm);

      const { category, subType } = classifyOsmTags(
        tags,
        el._fallbackCategory || targetCategories[0] || 'Altro',
        el._fallbackSubType || 'Attività Locale'
      );

      const street = tags['addr:street'] || '';
      const houseNumber = tags['addr:housenumber'] || '';
      const suburb = tags['addr:suburb'] || tags['addr:quarter'] || '';
      const city = tags['addr:city'] || cityLabel || 'Salerno';
      const address = street
        ? `${street}${houseNumber ? `, ${houseNumber}` : ''}`
        : suburb
          ? `Zona ${suburb}`
          : city;
      const zone = suburb ? `${suburb} (${city})` : city;

      const phone = (tags.phone || tags['contact:phone'] || '').trim();
      const mobile = (tags.mobile || tags['contact:mobile'] || '').trim();
      const email = (tags.email || tags['contact:email'] || '').trim();

      let instagram = (tags['contact:instagram'] || tags.instagram || '').trim();
      let facebook = (tags['contact:facebook'] || tags.facebook || '').trim();
      if (websiteRaw.toLowerCase().includes('instagram.com') && !instagram) instagram = websiteRaw;
      if (websiteRaw.toLowerCase().includes('facebook.com') && !facebook) facebook = websiteRaw;

      let presenceType: OnlinePresenceType = 'No Site Found';
      let currentOnlinePresence = 'Nessun sito web censito su mappa';
      if (hasOwnWebsite) {
        presenceType = 'Sito Obsoleto / Lento';
        currentOnlinePresence = `Sito rilevato: ${websiteRaw}`;
      } else if (instagram || facebook || socialUrlIsWebsite) {
        presenceType = 'Social Only';
        currentOnlinePresence = `Solo Social (${instagram || facebook || websiteRaw})`;
      }

      const pitch = buildPitchForBusiness(rawName, category, subType, zone, hasOwnWebsite, websiteRaw);

      results.push({
        tempId: `osm-${el.type}-${el.id}`,
        name: rawName,
        category,
        osmSubType: subType,
        address,
        zone,
        phone,
        mobile: mobile || (isItalianMobile(phone) ? phone : ''),
        email,
        instagram,
        facebook,
        website: hasOwnWebsite ? websiteRaw : '',
        hasOwnWebsite,
        currentOnlinePresence,
        presenceType,
        painPoint: pitch.painPoint,
        hook: pitch.hook,
        suggestedPlan: pitch.suggestedPlan,
        estimatedValue: pitch.estimatedValue,
        lat,
        lng,
        sourceEngine: 'osm',
      });
    }

    results.sort((a, b) => {
      if (a.hasOwnWebsite !== b.hasOwnWebsite) return a.hasOwnWebsite ? 1 : -1;
      const aHasContact = a.mobile || a.phone || a.email ? 1 : 0;
      const bHasContact = b.mobile || b.phone || b.email ? 1 : 0;
      if (aHasContact !== bHasContact) return bHasContact - aHasContact;
      return a.name.localeCompare(b.name);
    });

    return NextResponse.json({
      success: true,
      engine: 'osm',
      count: results.length,
      results: results.slice(0, 160),
    });
  } catch (err: any) {
    console.error('Discover leads error:', err);
    return NextResponse.json(
      { success: false, error: err?.message || 'Errore interno durante la ricerca', results: [] },
      { status: 500 }
    );
  }
}
