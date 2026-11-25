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
}

const OVERPASS_ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.private.coffee/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
];

const NOMINATIM_CATEGORY_TERMS: Record<LeadCategory, string[]> = {
  'Ristorazione & Food': ['ristorante', 'pizzeria', 'trattoria'],
  'Fotografi & Wedding': ['fotografo'],
  'Barber & Beauty': ['barbiere', 'parrucchiere', 'centro estetico'],
  'Salute & Fisioterapia': ['fisioterapia', 'dentista', 'studio medico'],
  'Fitness & CrossFit': ['palestra', 'fitness'],
  'Studi Professionali': ['avvocato', 'commercialista', 'architetto'],
  Altro: ['negozio', 'studio'],
};

async function fallbackNominatimSearch(
  categories: LeadCategory[],
  centerLat: number,
  centerLng: number,
  radiusMeters: number
): Promise<any[]> {
  const degLat = radiusMeters / 111000;
  const degLng = radiusMeters / (111000 * Math.cos((centerLat * Math.PI) / 180));
  const left = (centerLng - degLng).toFixed(4);
  const right = (centerLng + degLng).toFixed(4);
  const top = (centerLat + degLat).toFixed(4);
  const bottom = (centerLat - degLat).toFixed(4);
  const viewbox = `${left},${top},${right},${bottom}`;

  const queries: Array<{ term: string; category: LeadCategory }> = [];
  for (const cat of categories.slice(0, 4)) {
    const terms = NOMINATIM_CATEGORY_TERMS[cat] || ['attività'];
    queries.push({ term: terms[0], category: cat });
  }

  const collected: any[] = [];
  for (const q of queries) {
    try {
      const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q.term)}&format=jsonv2&addressdetails=1&extratags=1&countrycodes=it&viewbox=${viewbox}&bounded=1&limit=18`;
      const res = await fetch(url, {
        headers: {
          Accept: 'application/json',
          'User-Agent': 'southdv-crm/1.0 (https://southdvstudio.eu)',
        },
      });
      if (!res.ok) continue;
      const items = await res.json();
      if (!Array.isArray(items)) continue;
      for (const item of items) {
        const extra = item.extratags || {};
        const addr = item.address || {};
        collected.push({
          type: item.osm_type || 'node',
          id: item.osm_id || item.place_id,
          lat: parseFloat(item.lat),
          lon: parseFloat(item.lon),
          tags: {
            ...extra,
            name: item.name || addr[item.addresstype] || item.display_name?.split(',')[0],
            amenity: item.category === 'amenity' ? item.type : extra.amenity,
            shop: item.category === 'shop' ? item.type : extra.shop,
            leisure: item.category === 'leisure' ? item.type : extra.leisure,
            healthcare: item.category === 'healthcare' ? item.type : extra.healthcare,
            office: item.category === 'office' ? item.type : extra.office,
            'addr:street': addr.road || addr.pedestrian || '',
            'addr:housenumber': addr.house_number || '',
            'addr:suburb': addr.suburb || addr.quarter || addr.neighbourhood || '',
            'addr:city': addr.city || addr.town || addr.village || 'Salerno',
          },
          _fallbackCategory: q.category,
        });
      }
    } catch {
      // ignore single query errors
    }
  }
  return collected;
}

function buildCategorySelectors(category: LeadCategory, lat: number, lng: number, radius: number): string[] {
  const around = `(around:${radius},${lat},${lng})`;
  switch (category) {
    case 'Ristorazione & Food':
      return [
        `nwr["amenity"~"^(restaurant|fast_food|cafe|pub|bar|ice_cream)$"]["name"]${around};`,
      ];
    case 'Fotografi & Wedding':
      return [
        `nwr["shop"="photo"]["name"]${around};`,
        `nwr["craft"="photographer"]["name"]${around};`,
        `nwr["office"="photographer"]["name"]${around};`,
      ];
    case 'Barber & Beauty':
      return [
        `nwr["shop"~"^(hairdresser|beauty|cosmetics)$"]["name"]${around};`,
        `nwr["amenity"="spa"]["name"]${around};`,
      ];
    case 'Salute & Fisioterapia':
      return [
        `nwr["healthcare"~"^(physiotherapist|osteopath|dentist|doctor|clinic)$"]["name"]${around};`,
        `nwr["amenity"~"^(dentist|clinic|doctors)$"]["name"]${around};`,
      ];
    case 'Fitness & CrossFit':
      return [
        `nwr["leisure"~"^(fitness_centre|sports_centre)$"]["name"]${around};`,
      ];
    case 'Studi Professionali':
      return [
        `nwr["office"~"^(lawyer|accountant|architect|estate_agent|notary|consulting)$"]["name"]${around};`,
      ];
    default:
      return [
        `nwr["shop"~"^(hairdresser|beauty|photo|bakery|pastry)$"]["name"]${around};`,
      ];
  }
}

function classifyOsmTags(tags: Record<string, string>, requestedCats: LeadCategory[]): {
  category: LeadCategory;
  subType: string;
} {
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
    const sub =
      shop === 'hairdresser'
        ? 'Parrucchiere / Barber'
        : shop === 'beauty'
          ? 'Centro Estetico'
          : 'Beauty & Wellness';
    return { category: 'Barber & Beauty', subType: sub };
  }

  if (healthcare || ['dentist', 'clinic', 'doctors'].includes(amenity)) {
    const sub =
      healthcare === 'physiotherapist' || healthcare === 'osteopath'
        ? 'Fisioterapia / Osteopatia'
        : healthcare === 'dentist' || amenity === 'dentist'
          ? 'Studio Dentistico'
          : 'Studio Medico / Salute';
    return { category: 'Salute & Fisioterapia', subType: sub };
  }

  if (['fitness_centre', 'sports_centre'].includes(leisure)) {
    return { category: 'Fitness & CrossFit', subType: 'Palestra / Centro Fitness' };
  }

  if (office) {
    return { category: 'Studi Professionali', subType: 'Studio Professionale' };
  }

  return { category: requestedCats[0] || 'Altro', subType: 'Attività Locale' };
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
    lower.includes('miodottore')
  );
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      categories = ['Ristorazione & Food', 'Barber & Beauty'],
      centerLat = 40.6805,
      centerLng = 14.7692,
      radiusMeters = 3500,
      onlyWithoutWebsite = false,
      existingNames = [],
      cityLabel = 'Salerno',
    } = body as {
      categories?: LeadCategory[];
      centerLat?: number;
      centerLng?: number;
      radiusMeters?: number;
      onlyWithoutWebsite?: boolean;
      existingNames?: string[];
      cityLabel?: string;
    };

    const targetCategories: LeadCategory[] =
      Array.isArray(categories) && categories.length > 0
        ? categories.slice(0, 6)
        : ['Ristorazione & Food', 'Barber & Beauty', 'Salute & Fisioterapia'];

    const clampedRadius = Math.min(Math.max(Number(radiusMeters) || 3500, 500), 25000);
    const selectors = targetCategories.flatMap((cat) =>
      buildCategorySelectors(cat, Number(centerLat), Number(centerLng), clampedRadius)
    );

    const overpassQuery = `
[out:json][timeout:14];
(
  ${selectors.join('\n  ')}
);
out center 180;
`;

    let elements: any[] = [];
    let lastError = '';

    for (const endpoint of OVERPASS_ENDPOINTS) {
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 9000);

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

        if (res.ok) {
          const text = await res.text();
          if (text.trim().startsWith('{')) {
            const json = JSON.parse(text);
            if (Array.isArray(json.elements) && json.elements.length > 0) {
              elements = json.elements;
              break;
            }
          }
        } else {
          lastError = `Overpass HTTP ${res.status}`;
        }
      } catch (err: any) {
        lastError = err?.message || 'Timeout Overpass';
      }
    }

    // Automatic fallback to Nominatim viewbox search if Overpass servers are busy
    if (elements.length === 0) {
      elements = await fallbackNominatimSearch(
        targetCategories,
        Number(centerLat),
        Number(centerLng),
        clampedRadius
      );
    }

    if (elements.length === 0 && lastError) {
      return NextResponse.json(
        {
          success: false,
          error: `Servizio mappe momentaneamente occupato (${lastError}). Riprova tra qualche secondo.`,
          results: [],
        },
        { status: 502 }
      );
    }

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

      if (onlyWithoutWebsite && hasOwnWebsite) continue;

      seenNormalized.add(norm);

      const { category, subType } = classifyOsmTags(tags, targetCategories);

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
      const mobile = (tags['contact:mobile'] || tags.mobile || '').trim();
      const email = (tags.email || tags['contact:email'] || '').trim();

      let instagram = (tags['contact:instagram'] || tags.instagram || '').trim();
      let facebook = (tags['contact:facebook'] || tags.facebook || '').trim();
      if (websiteRaw.toLowerCase().includes('instagram.com') && !instagram) {
        instagram = websiteRaw;
      }
      if (websiteRaw.toLowerCase().includes('facebook.com') && !facebook) {
        facebook = websiteRaw;
      }

      let presenceType: OnlinePresenceType = 'No Site Found';
      let currentOnlinePresence = 'Nessun sito web censito su mappa';
      if (hasOwnWebsite) {
        presenceType = 'Sito Obsoleto / Lento';
        currentOnlinePresence = `Sito rilevato: ${websiteRaw}`;
      } else if (instagram || facebook || socialUrlIsWebsite) {
        presenceType = 'Social Only';
        currentOnlinePresence = `Solo Social (${instagram || facebook || websiteRaw})`;
      }

      const pitch = buildPitchForBusiness(
        rawName,
        category,
        subType,
        zone,
        hasOwnWebsite,
        websiteRaw
      );

      results.push({
        tempId: `osm-${el.type}-${el.id}`,
        name: rawName,
        category,
        osmSubType: subType,
        address,
        zone,
        phone,
        mobile: mobile || (phone.startsWith('3') || phone.startsWith('+393') ? phone : ''),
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
      });
    }

    // Sort: businesses WITHOUT their own website first, then those with phone/email, then alphabetical
    results.sort((a, b) => {
      if (a.hasOwnWebsite !== b.hasOwnWebsite) return a.hasOwnWebsite ? 1 : -1;
      const aHasContact = a.mobile || a.phone || a.email ? 1 : 0;
      const bHasContact = b.mobile || b.phone || b.email ? 1 : 0;
      if (aHasContact !== bHasContact) return bHasContact - aHasContact;
      return a.name.localeCompare(b.name);
    });

    return NextResponse.json({
      success: true,
      count: results.length,
      results: results.slice(0, 80),
    });
  } catch (err: any) {
    console.error('Discover leads error:', err);
    return NextResponse.json(
      { success: false, error: err?.message || 'Errore interno durante la ricerca', results: [] },
      { status: 500 }
    );
  }
}
