'use client';

import React, { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  CompanyLead,
  LeadCategory,
  LeadStatus,
} from '../types/crm';
import {
  SALERNO_CENTER,
  GeoCoords,
  getInstantLeadCoords,
  geocodeLeadWithNominatim,
  saveCoordToCache,
  getCategoryVisuals,
  getStatusVisuals,
} from '../lib/geocoding';
import { formatCurrency } from '../lib/utils';
import { generateWhatsAppUrl } from '../lib/whatsapp';
import type { DiscoveredBusiness } from '../app/api/discover-leads/route';
import {
  MapPin,
  Sparkles,
  Search,
  Plus,
  Check,
  Phone,
  Mail,
  ExternalLink,
  Navigation,
  Layers,
  Crosshair,
  Loader2,
  Globe,
  AlertCircle,
  CheckSquare,
  Square,
  Building2,
  X,
  RefreshCw,
  KeyRound,
  Star,
} from 'lucide-react';

interface MapDiscoveryViewProps {
  leads: CompanyLead[];
  onSelectLead: (lead: CompanyLead) => void;
  onAddLead: (lead: CompanyLead) => void;
  onAdvanceStatus: (leadId: string, nextStatus: LeadStatus) => void;
  onTrackContact: () => void;
}

type MapTileTheme = 'dark' | 'street' | 'satellite';
type LeadFilterMode = 'da_contattare' | 'all' | 'in_corso';
type SidebarMode = 'crm' | 'discover';

const TILE_LAYERS: Record<
  MapTileTheme,
  { label: string; url: string; attribution: string }
> = {
  dark: {
    label: 'Dark Studio',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',
    attribution: '&copy; Esri, OpenStreetMap contributors',
  },
  street: {
    label: 'Stradale',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',
    attribution: '&copy; Esri, OpenStreetMap contributors',
  },
  satellite: {
    label: 'Satellite',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: '&copy; Esri, Maxar',
  },
};

const SEARCH_AREAS = [
  { id: 'salerno-centro', label: 'Salerno Città Completa (6 km)', lat: 40.672, lng: 14.782, radius: 6000 },
  { id: 'salerno-all', label: 'Salerno + Provincia Vicina (10 km)', lat: 40.670, lng: 14.795, radius: 10000 },
  { id: 'pontecagnano', label: 'Pontecagnano / San Leonardo (6 km)', lat: 40.648, lng: 14.855, radius: 6000 },
  { id: 'cava-vietri', label: "Cava de' Tirreni & Vietri (6 km)", lat: 40.692, lng: 14.712, radius: 6000 },
  { id: 'battipaglia', label: 'Battipaglia / Bellizzi (6 km)', lat: 40.6122, lng: 14.9798, radius: 6000 },
  { id: 'costiera', label: 'Costiera Amalfitana (14 km)', lat: 40.634, lng: 14.602, radius: 14000 },
];

const CATEGORY_OPTIONS: Array<{ value: LeadCategory | 'auto'; label: string }> = [
  { value: 'auto', label: '✨ Come i lead già presenti (Auto)' },
  { value: 'Ristorazione & Food', label: '🍕 Ristorazione & Food' },
  { value: 'Barber & Beauty', label: '💈 Barber & Beauty' },
  { value: 'Salute & Fisioterapia', label: '🩺 Salute & Fisioterapia' },
  { value: 'Fitness & CrossFit', label: '🏋️ Fitness & CrossFit' },
  { value: 'Fotografi & Wedding', label: '📸 Fotografi & Wedding' },
  { value: 'Studi Professionali', label: '💼 Studi Professionali' },
];

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export const MapDiscoveryView: React.FC<MapDiscoveryViewProps> = ({
  leads,
  onSelectLead,
  onAddLead,
  onAdvanceStatus,
  onTrackContact,
}) => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const crmLayerRef = useRef<L.LayerGroup | null>(null);
  const discoverLayerRef = useRef<L.LayerGroup | null>(null);
  const markerByIdRef = useRef<Record<string, L.Marker>>({});

  // Map & Filter State
  const [tileTheme, setTileTheme] = useState<MapTileTheme>('dark');
  const [leadFilterMode, setLeadFilterMode] = useState<LeadFilterMode>('da_contattare');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [searchText, setSearchText] = useState('');
  const [sidebarMode, setSidebarMode] = useState<SidebarMode>('crm');
  const [activeLeadId, setActiveLeadId] = useState<string | null>(null);

  // Coordinates state for all CRM leads
  const [coordsMap, setCoordsMap] = useState<Record<string, GeoCoords>>({});
  const [isGeocoding, setIsGeocoding] = useState(false);

  // Discovery ("Cerca Altre Aziende Simili") State
  const [showDiscoverBar, setShowDiscoverBar] = useState(false);
  const [discoverCategory, setDiscoverCategory] = useState<LeadCategory | 'auto'>('auto');
  const [discoverAreaId, setDiscoverAreaId] = useState<string>('salerno-centro');
  const [websiteFilter, setWebsiteFilter] = useState<'all' | 'without_website' | 'with_website'>('all');
  const [customQuery, setCustomQuery] = useState('');
  const [useViewportCenter, setUseViewportCenter] = useState(false);
  const [isDiscovering, setIsDiscovering] = useState(false);
  const [discoverError, setDiscoverError] = useState<string | null>(null);
  const [discoveredList, setDiscoveredList] = useState<DiscoveredBusiness[]>([]);
  const [selectedDiscoverIds, setSelectedDiscoverIds] = useState<Set<string>>(new Set());
  const [addedDiscoverIds, setAddedDiscoverIds] = useState<Set<string>>(new Set());
  const [activeDiscoverId, setActiveDiscoverId] = useState<string | null>(null);
  const [discoverEngine, setDiscoverEngine] = useState<'google' | 'tomtom' | 'osm' | null>(null);
  const [tomtomApiKey, setTomtomApiKey] = useState<string>(() => {
    if (typeof window === 'undefined') return '';
    return localStorage.getItem('southdv_tomtom_api_key') || '';
  });
  const [googleApiKey, setGoogleApiKey] = useState<string>(() => {
    if (typeof window === 'undefined') return '';
    return localStorage.getItem('southdv_google_places_key') || '';
  });
  const [showKeyConfig, setShowKeyConfig] = useState(false);

  const handleSaveTomTomKey = (val: string) => {
    setTomtomApiKey(val);
    if (typeof window !== 'undefined') {
      if (val.trim()) localStorage.setItem('southdv_tomtom_api_key', val.trim());
      else localStorage.removeItem('southdv_tomtom_api_key');
    }
  };

  const handleSaveGoogleKey = (val: string) => {
    setGoogleApiKey(val);
    if (typeof window !== 'undefined') {
      if (val.trim()) localStorage.setItem('southdv_google_places_key', val.trim());
      else localStorage.removeItem('southdv_google_places_key');
    }
  };

  // Keep latest callbacks in refs for Leaflet DOM event listeners
  const callbacksRef = useRef({
    onSelectLead,
    onAdvanceStatus,
    onTrackContact,
    onAddLead,
  });
  callbacksRef.current = {
    onSelectLead,
    onAdvanceStatus,
    onTrackContact,
    onAddLead,
  };

  // Compute instant coordinates + async Nominatim refinement for unknown addresses
  useEffect(() => {
    let cancelled = false;
    const initial: Record<string, GeoCoords> = {};
    const toGeocode: CompanyLead[] = [];

    for (const lead of leads) {
      const instant = getInstantLeadCoords(lead);
      initial[lead.id] = instant;
      if (instant.source === 'zone_fallback' && lead.address && !lead.address.includes('southdvstudio')) {
        toGeocode.push(lead);
      }
    }
    setCoordsMap(initial);

    if (toGeocode.length > 0) {
      setIsGeocoding(true);
      (async () => {
        for (const lead of toGeocode.slice(0, 30)) {
          if (cancelled) break;
          const resolved = await geocodeLeadWithNominatim(lead);
          if (resolved && !cancelled) {
            setCoordsMap((prev) => ({ ...prev, [lead.id]: resolved }));
          }
          await new Promise((r) => setTimeout(r, 350));
        }
        if (!cancelled) setIsGeocoding(false);
      })();
    }

    return () => {
      cancelled = true;
    };
  }, [leads]);

  // Filtered CRM leads shown on map & left list
  const visibleLeads = useMemo(() => {
    return leads.filter((lead) => {
      if (leadFilterMode === 'da_contattare' && lead.status !== 'da_contattare') {
        return false;
      }
      if (
        leadFilterMode === 'in_corso' &&
        !['contattato', 'interessato', 'bozza_inviata', 'chiuso'].includes(lead.status)
      ) {
        return false;
      }
      if (categoryFilter !== 'all' && lead.category !== categoryFilter) {
        return false;
      }
      if (searchText.trim()) {
        const q = searchText.toLowerCase();
        const hay = `${lead.name} ${lead.address} ${lead.zone} ${lead.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [leads, leadFilterMode, categoryFilter, searchText]);

  const toContactCount = useMemo(
    () => leads.filter((l) => l.status === 'da_contattare').length,
    [leads]
  );

  // Convert a DiscoveredBusiness into a CRM CompanyLead
  const convertDiscoveredToLead = useCallback(
    (biz: DiscoveredBusiness): CompanyLead => {
      const id = `lead-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      saveCoordToCache(id, biz.lat, biz.lng);
      return {
        id,
        name: biz.name,
        category: biz.category,
        address: biz.address,
        zone: biz.zone,
        phone: biz.phone,
        mobile: biz.mobile,
        email: biz.email,
        instagram: biz.instagram,
        facebook: biz.facebook,
        currentOnlinePresence: biz.currentOnlinePresence,
        presenceType: biz.presenceType,
        painPoint: biz.painPoint,
        hook: biz.hook,
        status: 'da_contattare',
        priority: biz.hasOwnWebsite ? 'Media' : 'Alta',
        suggestedPlan: biz.suggestedPlan,
        estimatedValue: biz.estimatedValue,
        notes: `Trovata tramite ricerca mappa (${biz.osmSubType}).${biz.website ? ` Sito: ${biz.website}` : ' Senza sito web rilevato.'}`,
        history: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
    },
    []
  );

  const handleImportSingleDiscovered = useCallback(
    (biz: DiscoveredBusiness) => {
      if (addedDiscoverIds.has(biz.tempId)) return;
      const newLead = convertDiscoveredToLead(biz);
      setCoordsMap((prev) => ({
        ...prev,
        [newLead.id]: { lat: biz.lat, lng: biz.lng, source: 'cache' },
      }));
      callbacksRef.current.onAddLead(newLead);
      setAddedDiscoverIds((prev) => {
        const next = new Set(prev);
        next.add(biz.tempId);
        return next;
      });
      setSelectedDiscoverIds((prev) => {
        const next = new Set(prev);
        next.delete(biz.tempId);
        return next;
      });
    },
    [addedDiscoverIds, convertDiscoveredToLead]
  );

  const handleImportSelectedDiscovered = useCallback(() => {
    const toImport = discoveredList.filter(
      (b) => selectedDiscoverIds.has(b.tempId) && !addedDiscoverIds.has(b.tempId)
    );
    if (toImport.length === 0) return;

    const newCoords: Record<string, GeoCoords> = {};
    const newAddedIds = new Set(addedDiscoverIds);

    for (const biz of toImport) {
      const newLead = convertDiscoveredToLead(biz);
      newCoords[newLead.id] = { lat: biz.lat, lng: biz.lng, source: 'cache' };
      callbacksRef.current.onAddLead(newLead);
      newAddedIds.add(biz.tempId);
    }

    setCoordsMap((prev) => ({ ...prev, ...newCoords }));
    setAddedDiscoverIds(newAddedIds);
    setSelectedDiscoverIds(new Set());
  }, [discoveredList, selectedDiscoverIds, addedDiscoverIds, convertDiscoveredToLead]);

  // Initialize Leaflet Map once on mount
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: SALERNO_CENTER,
      zoom: 14,
      zoomControl: false,
    });

    L.control.zoom({ position: 'bottomright' }).addTo(map);

    const tile = L.tileLayer(TILE_LAYERS.dark.url, {
      attribution: TILE_LAYERS.dark.attribution,
      maxZoom: 19,
    }).addTo(map);

    const crmLayer = L.layerGroup().addTo(map);
    const discoverLayer = L.layerGroup().addTo(map);

    mapInstanceRef.current = map;
    tileLayerRef.current = tile;
    crmLayerRef.current = crmLayer;
    discoverLayerRef.current = discoverLayer;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
      tileLayerRef.current = null;
      crmLayerRef.current = null;
      discoverLayerRef.current = null;
    };
  }, []);

  // Update map tile theme
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
    }
    const cfg = TILE_LAYERS[tileTheme];
    tileLayerRef.current = L.tileLayer(cfg.url, {
      attribution: cfg.attribution,
      maxZoom: 19,
    }).addTo(map);
  }, [tileTheme]);

  // Render CRM Lead Markers
  useEffect(() => {
    const layer = crmLayerRef.current;
    const map = mapInstanceRef.current;
    if (!layer || !map) return;

    layer.clearLayers();
    markerByIdRef.current = {};

    for (const lead of visibleLeads) {
      const coords = coordsMap[lead.id] || getInstantLeadCoords(lead);
      const catVis = getCategoryVisuals(lead.category);
      const stVis = getStatusVisuals(lead.status);
      const isPending = lead.status === 'da_contattare';
      const isSelected = activeLeadId === lead.id;

      const iconHtml = `
        <div style="position:relative;display:flex;align-items:center;justify-content:center;width:36px;height:36px;">
          ${
            isPending
              ? `<span class="pin-pulse-ring" style="position:absolute;inset:0;border-radius:9999px;border:2px solid ${stVis.ringColor};opacity:0.75;"></span>`
              : ''
          }
          <div style="
            position:relative;
            width:${isSelected ? '38px' : '32px'};
            height:${isSelected ? '38px' : '32px'};
            border-radius:9999px;
            background:#121417;
            border:2.5px solid ${stVis.ringColor};
            box-shadow:0 4px 12px rgba(0,0,0,0.65);
            display:flex;
            align-items:center;
            justify-content:center;
            font-size:${isSelected ? '17px' : '15px'};
            transition:transform 0.15s ease;
          ">
            ${catVis.emoji}
          </div>
        </div>
      `;

      const icon = L.divIcon({
        html: iconHtml,
        className: 'southdv-custom-marker',
        iconSize: [36, 36],
        iconAnchor: [18, 18],
        popupAnchor: [0, -18],
      });

      const marker = L.marker([coords.lat, coords.lng], { icon });

      // Build popup DOM element cleanly with interactive buttons
      const popupEl = document.createElement('div');
      popupEl.className = 'p-3.5 text-xs space-y-2.5';

      const phoneNum = lead.mobile || lead.phone;
      const gmapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        `${lead.name} ${lead.address} ${lead.zone}`
      )}`;

      popupEl.innerHTML = `
        <div class="flex items-start justify-between gap-2 pr-4">
          <div>
            <div class="text-[10px] font-bold uppercase tracking-wider" style="color:${catVis.color}">
              ${catVis.emoji} ${escapeHtml(lead.category)}
            </div>
            <div class="text-sm font-black text-white leading-tight mt-0.5">${escapeHtml(lead.name)}</div>
          </div>
        </div>
        <div class="text-[11px] text-gray-400 leading-snug">
          📍 ${escapeHtml(lead.address || 'Salerno')} · <span class="text-gray-300">${escapeHtml(lead.zone)}</span>
        </div>
        <div class="flex items-center gap-1.5 flex-wrap">
          <span class="px-2 py-0.5 rounded-full text-[10px] font-bold border" style="border-color:${stVis.ringColor};color:${stVis.ringColor};background:rgba(0,0,0,0.35);">
            ${escapeHtml(stVis.label)}
          </span>
          <span class="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-white/5 text-gray-300 border border-white/10">
            ${escapeHtml(lead.presenceType)}
          </span>
        </div>
        <div class="p-2 rounded-lg bg-[#090a0c] border border-[#24272c] text-[11px] text-gray-300 leading-relaxed">
          <strong class="text-[#1c9cf0]">Hook:</strong> ${escapeHtml(lead.hook || lead.painPoint || 'Proposta bozza gratuita in 7 giorni')}
        </div>
        <div class="grid grid-cols-2 gap-1.5 pt-1">
          <button type="button" data-action="open" class="col-span-2 py-1.5 px-2.5 rounded-lg bg-[#1c9cf0] hover:bg-[#1a8cd8] text-black font-bold text-[11px] transition-colors">
            Apri Scheda Completa
          </button>
          ${
            phoneNum
              ? `<a href="${escapeHtml(generateWhatsAppUrl(phoneNum, `Ciao! Sono Andrea di southdv.studio, abbiamo preparato una bozza per ${lead.name}.`))}" target="_blank" rel="noopener noreferrer" data-action="wa" class="text-center py-1.5 px-2 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/30 font-bold text-[11px]">
                  💬 WhatsApp
                </a>`
              : `<span class="text-center py-1.5 px-2 rounded-lg bg-white/5 text-gray-500 border border-white/10 text-[10px]">No WhatsApp</span>`
          }
          <a href="${escapeHtml(gmapsUrl)}" target="_blank" rel="noopener noreferrer" class="text-center py-1.5 px-2 rounded-lg bg-white/5 hover:bg-white/10 text-gray-200 border border-white/10 font-semibold text-[11px]">
            🗺️ Google Maps
          </a>
          ${
            lead.status === 'da_contattare'
              ? `<button type="button" data-action="mark-contacted" class="col-span-2 py-1.5 px-2 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30 font-bold text-[11px]">
                  🚀 Segna come Contattato
                </button>`
              : ''
          }
        </div>
      `;

      popupEl.querySelector('[data-action="open"]')?.addEventListener('click', () => {
        callbacksRef.current.onSelectLead(lead);
      });
      popupEl.querySelector('[data-action="wa"]')?.addEventListener('click', () => {
        callbacksRef.current.onTrackContact();
      });
      popupEl.querySelector('[data-action="mark-contacted"]')?.addEventListener('click', () => {
        callbacksRef.current.onAdvanceStatus(lead.id, 'contattato');
        callbacksRef.current.onTrackContact();
        marker.closePopup();
      });

      marker.bindPopup(popupEl, {
        className: 'southdv-dark-popup',
        maxWidth: 300,
      });

      marker.on('click', () => {
        setActiveLeadId(lead.id);
      });

      marker.addTo(layer);
      markerByIdRef.current[lead.id] = marker;
    }
  }, [visibleLeads, coordsMap, activeLeadId]);

  // Render Discovered Similar Businesses Markers
  useEffect(() => {
    const layer = discoverLayerRef.current;
    if (!layer) return;

    layer.clearLayers();

    for (const biz of discoveredList) {
      if (addedDiscoverIds.has(biz.tempId)) continue;
      const isSelected = activeDiscoverId === biz.tempId;
      const catVis = getCategoryVisuals(biz.category);
      const pinColor = biz.hasOwnWebsite ? '#38bdf8' : '#10b981';

      const iconHtml = `
        <div style="position:relative;display:flex;align-items:center;justify-content:center;width:36px;height:36px;">
          <span class="pin-pulse-ring" style="position:absolute;inset:0;border-radius:9999px;border:2px dashed ${pinColor};"></span>
          <div style="
            position:relative;
            width:${isSelected ? '36px' : '30px'};
            height:${isSelected ? '36px' : '30px'};
            border-radius:9999px;
            background:#064e3b;
            border:2px solid ${pinColor};
            box-shadow:0 4px 14px rgba(16,185,129,0.45);
            display:flex;
            align-items:center;
            justify-content:center;
            font-size:14px;
            color:#ffffff;
            font-weight:900;
          ">
            +
          </div>
        </div>
      `;

      const icon = L.divIcon({
        html: iconHtml,
        className: 'southdv-discover-marker',
        iconSize: [36, 36],
        iconAnchor: [18, 18],
        popupAnchor: [0, -18],
      });

      const marker = L.marker([biz.lat, biz.lng], { icon });

      const popupEl = document.createElement('div');
      popupEl.className = 'p-3.5 text-xs space-y-2.5';
      const gmapsUrl =
        biz.googleMapsUri ||
        `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
          `${biz.name} ${biz.address} ${biz.zone}`
        )}`;

      popupEl.innerHTML = `
        <div class="pr-4">
          <div class="text-[10px] font-black uppercase tracking-wider text-emerald-400">
            ${biz.sourceEngine === 'google' ? '🔍 Google Maps' : biz.sourceEngine === 'tomtom' ? '🧭 TomTom Search' : '✨ OpenStreetMap'} · ${catVis.emoji} ${escapeHtml(biz.osmSubType)}
          </div>
          <div class="text-sm font-black text-white leading-tight mt-0.5">${escapeHtml(biz.name)}</div>
        </div>
        <div class="text-[11px] text-gray-400">
          📍 ${escapeHtml(biz.address)} · ${escapeHtml(biz.zone)}
        </div>
        <div class="flex items-center gap-1.5 flex-wrap">
          ${
            biz.hasOwnWebsite
              ? `<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-sky-500/20 text-sky-300 border border-sky-500/40">🌐 Ha Sito Web</span>`
              : `<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">🔥 Senza Sito Web</span>`
          }
          ${
            typeof biz.rating === 'number'
              ? `<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40">⭐ ${biz.rating}${biz.userRatingCount ? ` (${biz.userRatingCount})` : ''}</span>`
              : ''
          }
          ${
            biz.mobile || biz.phone
              ? `<span class="px-2 py-0.5 rounded-full text-[10px] bg-white/5 text-gray-200 border border-white/10">📞 ${escapeHtml(biz.mobile || biz.phone)}</span>`
              : ''
          }
        </div>
        <div class="p-2 rounded-lg bg-[#090a0c] border border-[#24272c] text-[11px] text-gray-300">
          ${escapeHtml(biz.hook)}
        </div>
        <div class="flex gap-1.5 pt-1">
          <button type="button" data-action="add" class="flex-1 py-1.5 px-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black font-black text-[11px] transition-colors">
            ➕ Aggiungi a Da Contattare
          </button>
          <a href="${escapeHtml(gmapsUrl)}" target="_blank" rel="noopener noreferrer" class="py-1.5 px-2.5 rounded-lg bg-white/5 hover:bg-white/10 text-gray-200 border border-white/10 font-semibold text-[11px]">
            Maps
          </a>
        </div>
      `;

      popupEl.querySelector('[data-action="add"]')?.addEventListener('click', () => {
        handleImportSingleDiscovered(biz);
        marker.closePopup();
      });

      marker.bindPopup(popupEl, {
        className: 'southdv-dark-popup',
        maxWidth: 300,
      });

      marker.on('click', () => {
        setActiveDiscoverId(biz.tempId);
        setSidebarMode('discover');
      });

      marker.addTo(layer);
      markerByIdRef.current[biz.tempId] = marker;
    }
  }, [discoveredList, addedDiscoverIds, activeDiscoverId, handleImportSingleDiscovered]);

  const focusLeadOnMap = (lead: CompanyLead) => {
    setActiveLeadId(lead.id);
    const map = mapInstanceRef.current;
    const coords = coordsMap[lead.id] || getInstantLeadCoords(lead);
    if (map) {
      map.flyTo([coords.lat, coords.lng], 16, { duration: 0.7 });
      setTimeout(() => {
        markerByIdRef.current[lead.id]?.openPopup();
      }, 350);
    }
  };

  const focusDiscoveredOnMap = (biz: DiscoveredBusiness) => {
    setActiveDiscoverId(biz.tempId);
    const map = mapInstanceRef.current;
    if (map) {
      map.flyTo([biz.lat, biz.lng], 16, { duration: 0.7 });
      setTimeout(() => {
        markerByIdRef.current[biz.tempId]?.openPopup();
      }, 350);
    }
  };

  const fitAllVisibleMarkers = () => {
    const map = mapInstanceRef.current;
    if (!map) return;
    const points: [number, number][] = [];

    for (const lead of visibleLeads) {
      const c = coordsMap[lead.id] || getInstantLeadCoords(lead);
      points.push([c.lat, c.lng]);
    }
    for (const biz of discoveredList) {
      if (!addedDiscoverIds.has(biz.tempId)) {
        points.push([biz.lat, biz.lng]);
      }
    }

    if (points.length === 0) {
      map.flyTo(SALERNO_CENTER, 13);
      return;
    }
    const bounds = L.latLngBounds(points);
    map.fitBounds(bounds, { padding: [50, 50], maxZoom: 15 });
  };

  // Run Similar Businesses Search via /api/discover-leads
  const handleDiscoverSimilar = async () => {
    setIsDiscovering(true);
    setDiscoverError(null);
    setShowDiscoverBar(true);

    try {
      // Determine categories from existing leads when 'auto' is selected
      let categoriesToSearch: LeadCategory[];
      if (discoverCategory === 'auto') {
        const catCounts: Record<string, number> = {};
        for (const l of leads) {
          if (l.category && l.category !== 'Altro') {
            catCounts[l.category] = (catCounts[l.category] || 0) + 1;
          }
        }
        const sortedCats = Object.entries(catCounts)
          .sort((a, b) => b[1] - a[1])
          .map(([c]) => c as LeadCategory);

        categoriesToSearch =
          sortedCats.length > 0
            ? sortedCats
            : ['Ristorazione & Food', 'Barber & Beauty', 'Salute & Fisioterapia', 'Fitness & CrossFit'];
      } else {
        categoriesToSearch = [discoverCategory];
      }

      const area = SEARCH_AREAS.find((a) => a.id === discoverAreaId) || SEARCH_AREAS[0];
      let centerLat = area.lat;
      let centerLng = area.lng;
      let cityLabel = area.label.split('(')[0].trim();

      if (useViewportCenter && mapInstanceRef.current) {
        const c = mapInstanceRef.current.getCenter();
        centerLat = c.lat;
        centerLng = c.lng;
        cityLabel = 'Zona Mappa';
      }

      const res = await fetch('/api/discover-leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          categories: categoriesToSearch,
          centerLat,
          centerLng,
          radiusMeters: area.radius,
          websiteFilter,
          customQuery: customQuery.trim(),
          existingNames: leads.map((l) => l.name),
          cityLabel,
          googleApiKey: googleApiKey.trim(),
          tomtomApiKey: tomtomApiKey.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setDiscoverError(data.error || 'Impossibile completare la ricerca.');
        return;
      }

      const results: DiscoveredBusiness[] = data.results || [];
      setDiscoverEngine(data.engine || 'osm');
      setDiscoveredList(results);
      setAddedDiscoverIds(new Set());
      setSelectedDiscoverIds(new Set());
      setSidebarMode('discover');

      // Fit map to discovered bounds if any
      if (results.length > 0 && mapInstanceRef.current) {
        const pts = results.slice(0, 30).map((r): [number, number] => [r.lat, r.lng]);
        mapInstanceRef.current.fitBounds(L.latLngBounds(pts), { padding: [45, 45], maxZoom: 15 });
      }
    } catch (err: any) {
      setDiscoverError(err?.message || 'Errore di rete durante la ricerca.');
    } finally {
      setIsDiscovering(false);
    }
  };

  const toggleDiscoverSelect = (tempId: string) => {
    setSelectedDiscoverIds((prev) => {
      const next = new Set(prev);
      if (next.has(tempId)) next.delete(tempId);
      else next.add(tempId);
      return next;
    });
  };

  const unaddedDiscoveredCount = discoveredList.filter((b) => !addedDiscoverIds.has(b.tempId)).length;

  return (
    <div className="h-full w-full flex flex-col rounded-xl border border-brand-border bg-[#0d0f12] overflow-hidden">
      {/* Top Toolbar */}
      <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 px-3 py-2 border-b border-brand-border bg-[#121417]">
        {/* Left: Status Filters + Category Chips */}
        <div className="flex flex-wrap items-center gap-1.5">
          <div className="flex items-center rounded-lg border border-brand-border bg-[#090a0c] p-0.5 text-[11px]">
            <button
              onClick={() => setLeadFilterMode('da_contattare')}
              className={`px-2.5 py-1 rounded-md font-bold transition-colors ${
                leadFilterMode === 'da_contattare'
                  ? 'bg-amber-500 text-black'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              📌 Da Contattare ({toContactCount})
            </button>
            <button
              onClick={() => setLeadFilterMode('all')}
              className={`px-2.5 py-1 rounded-md font-bold transition-colors ${
                leadFilterMode === 'all'
                  ? 'bg-brand-blue text-black'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              Tutti ({leads.length})
            </button>
            <button
              onClick={() => setLeadFilterMode('in_corso')}
              className={`px-2.5 py-1 rounded-md font-bold transition-colors ${
                leadFilterMode === 'in_corso'
                  ? 'bg-cyan-500 text-black'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              In Corso
            </button>
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-lg border border-brand-border bg-[#090a0c] px-2.5 py-1 text-[11px] font-semibold text-gray-200 focus:border-brand-blue focus:outline-none"
          >
            <option value="all">Tutte le Categorie</option>
            <option value="Ristorazione & Food">🍕 Ristorazione & Food</option>
            <option value="Fotografi & Wedding">📸 Fotografi & Wedding</option>
            <option value="Barber & Beauty">💈 Barber & Beauty</option>
            <option value="Salute & Fisioterapia">🩺 Salute & Fisioterapia</option>
            <option value="Fitness & CrossFit">🏋️ Fitness & CrossFit</option>
            <option value="Studi Professionali">💼 Studi Professionali</option>
          </select>

          {isGeocoding && (
            <span className="flex items-center gap-1 text-[10px] text-cyan-400 px-2 py-0.5 rounded bg-cyan-500/10 border border-cyan-500/20">
              <Loader2 className="h-3 w-3 animate-spin" />
              Geolocalizzazione...
            </span>
          )}
        </div>

        {/* Right: Map Controls + BIG "Cerca Altre Aziende Simili" Button */}
        <div className="flex flex-wrap items-center gap-2 ml-auto">
          {/* Map Style Selector */}
          <div className="hidden sm:flex items-center rounded-lg border border-brand-border bg-[#090a0c] p-0.5 text-[11px]">
            <Layers className="h-3.5 w-3.5 text-gray-400 mx-1.5" />
            {(Object.keys(TILE_LAYERS) as MapTileTheme[]).map((key) => (
              <button
                key={key}
                onClick={() => setTileTheme(key)}
                className={`px-2 py-0.5 rounded font-semibold transition-colors ${
                  tileTheme === key
                    ? 'bg-white/15 text-white'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                {TILE_LAYERS[key].label}
              </button>
            ))}
          </div>

          <button
            onClick={fitAllVisibleMarkers}
            className="flex items-center gap-1 rounded-lg border border-brand-border bg-[#090a0c] hover:bg-white/5 px-2.5 py-1.5 text-[11px] font-semibold text-gray-200 transition-colors"
            title="Centra mappa su tutti i punti"
          >
            <Crosshair className="h-3.5 w-3.5 text-brand-blue" />
            <span className="hidden md:inline">Centra Mappa</span>
          </button>

          {/* Main CTA: Cerca Altre Aziende Simili */}
          <button
            onClick={() => {
              if (!showDiscoverBar) {
                setShowDiscoverBar(true);
              } else {
                handleDiscoverSimilar();
              }
            }}
            disabled={isDiscovering}
            className="flex items-center gap-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:opacity-60 px-3 py-1.5 text-xs font-black text-black shadow-neo-green transition-all"
          >
            {isDiscovering ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Sparkles className="h-3.5 w-3.5" />
            )}
            <span>Cerca Altre Aziende Simili</span>
          </button>
        </div>
      </div>

      {/* Expandable Search Config Strip for "Cerca Altre Aziende Simili" */}
      {showDiscoverBar && (
        <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-emerald-950/25 border-b border-emerald-500/30 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-bold text-emerald-300 flex items-center gap-1">
              <Building2 className="h-3.5 w-3.5" />
              Cerca aziende reali sulla mappa:
            </span>

            <select
              value={discoverCategory}
              onChange={(e) => setDiscoverCategory(e.target.value as LeadCategory | 'auto')}
              className="rounded-md border border-emerald-500/30 bg-[#090a0c] px-2 py-1 text-[11px] text-white focus:border-emerald-400 focus:outline-none"
            >
              {CATEGORY_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>

            <input
              type="text"
              value={customQuery}
              onChange={(e) => setCustomQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleDiscoverSimilar();
              }}
              placeholder="Nome o parola chiave (opz.)..."
              className="w-44 rounded-md border border-emerald-500/30 bg-[#090a0c] px-2.5 py-1 text-[11px] text-white placeholder-gray-500 focus:border-emerald-400 focus:outline-none"
              title="Lascia vuoto per cercare per categoria, oppure scrivi es. 'pizzeria', 'bar', 'osteopata' o il nome di un locale"
            />

            <select
              value={discoverAreaId}
              onChange={(e) => {
                setDiscoverAreaId(e.target.value);
                setUseViewportCenter(false);
              }}
              disabled={useViewportCenter}
              className="rounded-md border border-emerald-500/30 bg-[#090a0c] px-2 py-1 text-[11px] text-white focus:border-emerald-400 focus:outline-none disabled:opacity-50"
            >
              {SEARCH_AREAS.map((area) => (
                <option key={area.id} value={area.id}>
                  📍 {area.label}
                </option>
              ))}
            </select>

            <label className="flex items-center gap-1.5 text-[11px] text-gray-200 cursor-pointer select-none px-2 py-1 rounded bg-[#090a0c] border border-brand-border">
              <input
                type="checkbox"
                checked={useViewportCenter}
                onChange={(e) => setUseViewportCenter(e.target.checked)}
                className="accent-emerald-500"
              />
              <span>Inquadratura attuale</span>
            </label>

            <select
              value={websiteFilter}
              onChange={(e) =>
                setWebsiteFilter(e.target.value as 'all' | 'without_website' | 'with_website')
              }
              className={`rounded-md border px-2 py-1 text-[11px] font-bold focus:outline-none ${
                websiteFilter === 'without_website'
                  ? 'border-amber-500/40 bg-amber-500/15 text-amber-300'
                  : websiteFilter === 'with_website'
                    ? 'border-sky-500/40 bg-sky-500/15 text-sky-300'
                    : 'border-emerald-500/30 bg-[#090a0c] text-gray-200'
              }`}
              title="Scegli se cercare attività senza sito, con sito o tutte"
            >
              <option value="all">🔍 Tutte (Con e Senza Sito Web)</option>
              <option value="without_website">🔥 Solo Senza Sito Web</option>
              <option value="with_website">🌐 Solo Con Sito Web (Redesign)</option>
            </select>

            <button
              type="button"
              onClick={() => setShowKeyConfig((v) => !v)}
              className={`flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded border transition-colors ${
                tomtomApiKey.trim() || googleApiKey.trim()
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                  : 'bg-[#090a0c] text-gray-300 border-brand-border hover:border-emerald-400'
              }`}
              title="Collega TomTom Search API (gratis senza carta) o Google Places API"
            >
              <KeyRound className="h-3 w-3" />
              <span>
                {tomtomApiKey.trim()
                  ? 'TomTom Attivo ✓'
                  : googleApiKey.trim()
                    ? 'Google Maps Attivo ✓'
                    : 'Collega API Ricerca (TomTom)'}
              </span>
            </button>
          </div>

          <div className="flex items-center gap-2 ml-auto">
            <a
              href={`https://www.google.com/maps/search/${encodeURIComponent(
                `${discoverCategory === 'auto' ? 'attività commerciali' : discoverCategory} ${
                  (SEARCH_AREAS.find((a) => a.id === discoverAreaId)?.label || 'Salerno').split('(')[0].trim()
                }`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden xl:flex items-center gap-1 rounded-md border border-brand-border bg-[#090a0c] hover:bg-white/5 px-2.5 py-1 text-[11px] font-semibold text-gray-200"
              title="Apri la stessa ricerca su Google Maps"
            >
              <ExternalLink className="h-3 w-3 text-blue-400" />
              <span>Apri in Google Maps</span>
            </a>

            <button
              onClick={handleDiscoverSimilar}
              disabled={isDiscovering}
              className="flex items-center gap-1.5 rounded-md bg-emerald-500 hover:bg-emerald-400 disabled:opacity-60 px-3 py-1 text-xs font-black text-black"
            >
              {isDiscovering ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Ricerca in corso...</span>
                </>
              ) : (
                <>
                  <Search className="h-3.5 w-3.5" />
                  <span>Avvia Ricerca</span>
                </>
              )}
            </button>
            <button
              onClick={() => setShowDiscoverBar(false)}
              className="p-1 text-gray-400 hover:text-white"
              title="Chiudi barra ricerca"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {showKeyConfig && (
            <div className="w-full mt-1 pt-2 border-t border-emerald-500/20 grid grid-cols-1 lg:grid-cols-2 gap-2 text-[11px]">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-emerald-300 font-bold">🧭 TomTom API Key (Gratis, 0 carte):</span>
                <input
                  type="password"
                  value={tomtomApiKey}
                  onChange={(e) => handleSaveTomTomKey(e.target.value)}
                  placeholder="Incolla chiave TomTom (2.500/giorno gratis)..."
                  className="flex-1 min-w-[200px] rounded-md border border-emerald-500/40 bg-[#090a0c] px-2.5 py-1 text-xs text-white font-mono focus:border-emerald-400 focus:outline-none"
                />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-blue-300 font-bold">🔑 Google Places API (Opzionale):</span>
                <input
                  type="password"
                  value={googleApiKey}
                  onChange={(e) => handleSaveGoogleKey(e.target.value)}
                  placeholder="Oppure incolla AIzaSy... (Google Cloud)"
                  className="flex-1 min-w-[200px] rounded-md border border-blue-500/40 bg-[#090a0c] px-2.5 py-1 text-xs text-white font-mono focus:border-blue-400 focus:outline-none"
                />
              </div>
            </div>
          )}
        </div>
      )}

      {/* Main Split View: Left Sidebar + Right Map */}
      <div className="flex-1 min-h-0 flex flex-col lg:flex-row">
        {/* Left Sidebar */}
        <aside className="w-full lg:w-[370px] xl:w-[400px] h-[42%] lg:h-full shrink-0 border-b lg:border-b-0 lg:border-r border-brand-border bg-[#0d0f12] flex flex-col min-h-0">
          {/* Sidebar Mode Tabs */}
          <div className="shrink-0 p-2 border-b border-brand-border bg-[#121417]/70 space-y-2">
            <div className="grid grid-cols-2 gap-1 rounded-lg bg-[#090a0c] p-0.5 border border-brand-border text-[11px]">
              <button
                onClick={() => setSidebarMode('crm')}
                className={`py-1.5 px-2 rounded-md font-bold transition-colors ${
                  sidebarMode === 'crm'
                    ? 'bg-brand-blue text-black'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                📍 Posti in Mappa ({visibleLeads.length})
              </button>
              <button
                onClick={() => setSidebarMode('discover')}
                className={`py-1.5 px-2 rounded-md font-bold transition-colors ${
                  sidebarMode === 'discover'
                    ? 'bg-emerald-500 text-black'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                ✨ Simili Trovate ({unaddedDiscoveredCount})
              </button>
            </div>

            {sidebarMode === 'crm' ? (
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-brand-muted" />
                <input
                  type="text"
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  placeholder="Filtra per nome, via o zona..."
                  className="w-full rounded-lg border border-brand-border bg-[#090a0c] py-1.5 pl-8 pr-7 text-xs text-white placeholder-brand-muted focus:border-brand-blue focus:outline-none"
                />
                {searchText && (
                  <button
                    onClick={() => setSearchText('')}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            ) : (
              discoveredList.length > 0 && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-[10px]">
                    <span className={`px-2 py-0.5 rounded font-bold border ${
                      discoverEngine === 'google'
                        ? 'bg-blue-500/15 text-blue-300 border-blue-500/30'
                        : discoverEngine === 'tomtom'
                          ? 'bg-rose-500/15 text-rose-300 border-rose-500/30'
                          : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                    }`}>
                      {discoverEngine === 'google'
                        ? '🔍 Motore: Google Maps Places'
                        : discoverEngine === 'tomtom'
                          ? '🧭 Motore: TomTom Search'
                          : '🗺️ Motore: OpenStreetMap + Photon'}
                    </span>
                    {discoverEngine === 'osm' && (
                      <button
                        onClick={() => {
                          setShowDiscoverBar(true);
                          setShowKeyConfig(true);
                        }}
                        className="text-emerald-400 hover:underline font-semibold"
                      >
                        Collega TomTom / Google →
                      </button>
                    )}
                  </div>
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="text-gray-400">
                      Selezionate: <strong className="text-emerald-400">{selectedDiscoverIds.size}</strong>
                    </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => {
                        const available = discoveredList
                          .filter((b) => !addedDiscoverIds.has(b.tempId))
                          .map((b) => b.tempId);
                        if (selectedDiscoverIds.size === available.length) {
                          setSelectedDiscoverIds(new Set());
                        } else {
                          setSelectedDiscoverIds(new Set(available));
                        }
                      }}
                      className="px-2 py-1 rounded border border-brand-border bg-[#090a0c] text-gray-300 hover:text-white"
                    >
                      Seleziona tutte
                    </button>
                    {selectedDiscoverIds.size > 0 && (
                      <button
                        onClick={handleImportSelectedDiscovered}
                        className="px-2.5 py-1 rounded bg-emerald-500 hover:bg-emerald-400 text-black font-black"
                      >
                        + Importa ({selectedDiscoverIds.size})
                      </button>
                    )}
                  </div>
                  </div>
                </div>
              )
            )}
          </div>

          {/* Sidebar List Content */}
          <div className="flex-1 overflow-y-auto p-2 space-y-2">
            {sidebarMode === 'crm' ? (
              visibleLeads.length === 0 ? (
                <div className="p-6 text-center text-xs text-brand-muted space-y-2">
                  <MapPin className="h-8 w-8 mx-auto text-gray-600" />
                  <p>Nessun posto trovato con questi filtri.</p>
                  <button
                    onClick={() => {
                      setLeadFilterMode('all');
                      setCategoryFilter('all');
                      setSearchText('');
                    }}
                    className="text-brand-blue hover:underline font-semibold"
                  >
                    Mostra tutti i lead
                  </button>
                </div>
              ) : (
                visibleLeads.map((lead) => {
                  const catVis = getCategoryVisuals(lead.category);
                  const stVis = getStatusVisuals(lead.status);
                  const isActive = activeLeadId === lead.id;
                  const phone = lead.mobile || lead.phone;

                  return (
                    <div
                      key={lead.id}
                      onClick={() => focusLeadOnMap(lead)}
                      className={`p-2.5 rounded-xl border cursor-pointer transition-all ${
                        isActive
                          ? 'bg-[#171a1f] border-brand-blue shadow-[0_0_0_1px_#1c9cf0]'
                          : 'bg-[#121417] border-brand-border hover:border-gray-600'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 text-[10px] font-bold">
                            <span>{catVis.emoji}</span>
                            <span style={{ color: catVis.color }}>{lead.category}</span>
                          </div>
                          <h4 className="font-bold text-xs text-white truncate mt-0.5">
                            {lead.name}
                          </h4>
                        </div>
                        <span
                          className={`shrink-0 px-1.5 py-0.5 rounded text-[10px] font-bold border ${stVis.badgeClass}`}
                        >
                          {stVis.label}
                        </span>
                      </div>

                      <div className="mt-1 text-[11px] text-gray-400 truncate">
                        📍 {lead.address} · {lead.zone}
                      </div>

                      <div className="mt-2 flex items-center justify-between gap-2 text-[10px]">
                        <div className="flex items-center gap-2 text-gray-400">
                          {phone && (
                            <span className="flex items-center gap-0.5 text-emerald-400">
                              <Phone className="h-3 w-3" /> {phone}
                            </span>
                          )}
                          {lead.email && (
                            <span className="flex items-center gap-0.5 text-blue-400">
                              <Mail className="h-3 w-3" /> Email
                            </span>
                          )}
                        </div>
                        <span className="font-bold text-emerald-400">
                          {formatCurrency(lead.estimatedValue || 599)}
                        </span>
                      </div>

                      <div className="mt-2 pt-2 border-t border-brand-border/60 flex items-center gap-1.5">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectLead(lead);
                          }}
                          className="flex-1 py-1 px-2 rounded bg-white/5 hover:bg-brand-blue hover:text-black text-gray-200 text-[11px] font-bold transition-colors"
                        >
                          Apri Scheda
                        </button>
                        <a
                          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                            `${lead.name} ${lead.address} ${lead.zone}`
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="py-1 px-2 rounded bg-white/5 hover:bg-white/10 text-gray-300 text-[11px] flex items-center gap-1"
                          title="Apri su Google Maps"
                        >
                          <Navigation className="h-3 w-3" />
                        </a>
                      </div>
                    </div>
                  );
                })
              )
            ) : (
              /* Discover Sidebar List */
              <div className="space-y-2">
                {discoverError && (
                  <div className="p-3 rounded-xl border border-rose-500/40 bg-rose-500/10 text-rose-300 text-xs flex items-start gap-2">
                    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold">Errore ricerca</p>
                      <p className="text-[11px] mt-0.5">{discoverError}</p>
                    </div>
                  </div>
                )}

                {isDiscovering ? (
                  <div className="p-8 text-center text-xs text-gray-300 space-y-3">
                    <Loader2 className="h-8 w-8 animate-spin text-emerald-400 mx-auto" />
                    <p className="font-bold">Scansione attività locali su mappa...</p>
                    <p className="text-[11px] text-gray-400">
                      Sto cercando aziende simili alle tue e verificando quali non hanno un sito web.
                    </p>
                  </div>
                ) : discoveredList.length === 0 ? (
                  <div className="p-6 text-center text-xs text-brand-muted space-y-3">
                    <Sparkles className="h-8 w-8 mx-auto text-emerald-400" />
                    <p className="text-white font-bold">Trova nuove aziende da contattare</p>
                    <p className="text-[11px] text-gray-400 leading-relaxed">
                      Premi il pulsante qui sotto per cercare automaticamente ristoranti, barbieri,
                      centri estetici, fisioterapisti, palestre e fotografi reali in zona che non sono ancora nel tuo CRM.
                    </p>
                    <button
                      onClick={handleDiscoverSimilar}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 px-4 py-2 text-xs font-black text-black"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>Cerca Aziende Simili Ora</span>
                    </button>
                  </div>
                ) : (
                  discoveredList.map((biz) => {
                    const isAdded = addedDiscoverIds.has(biz.tempId);
                    const isChecked = selectedDiscoverIds.has(biz.tempId);
                    const isActive = activeDiscoverId === biz.tempId;
                    const catVis = getCategoryVisuals(biz.category);

                    return (
                      <div
                        key={biz.tempId}
                        onClick={() => !isAdded && focusDiscoveredOnMap(biz)}
                        className={`p-2.5 rounded-xl border transition-all ${
                          isAdded
                            ? 'bg-emerald-950/20 border-emerald-500/30 opacity-60'
                            : isActive
                              ? 'bg-[#171a1f] border-emerald-400 cursor-pointer'
                              : 'bg-[#121417] border-brand-border hover:border-emerald-500/50 cursor-pointer'
                        }`}
                      >
                        <div className="flex items-start gap-2">
                          {!isAdded && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleDiscoverSelect(biz.tempId);
                              }}
                              className="mt-0.5 text-gray-400 hover:text-emerald-400"
                            >
                              {isChecked ? (
                                <CheckSquare className="h-4 w-4 text-emerald-400" />
                              ) : (
                                <Square className="h-4 w-4" />
                              )}
                            </button>
                          )}

                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-1">
                              <span className="text-[10px] font-bold" style={{ color: catVis.color }}>
                                {catVis.emoji} {biz.osmSubType}
                              </span>
                              {biz.hasOwnWebsite ? (
                                <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-sky-500/20 text-sky-300 border border-sky-500/30">
                                  🌐 Ha sito
                                </span>
                              ) : (
                                <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                                  🔥 Senza sito
                                </span>
                              )}
                            </div>

                            <h4 className="font-bold text-xs text-white truncate mt-0.5">
                              {biz.name}
                            </h4>
                            <p className="text-[11px] text-gray-400 truncate mt-0.5">
                              📍 {biz.address} · {biz.zone}
                            </p>

                            <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[10px]">
                              {typeof biz.rating === 'number' && (
                                <span className="text-amber-400 flex items-center gap-0.5 font-bold">
                                  <Star className="h-3 w-3 fill-amber-400" /> {biz.rating}
                                  {biz.userRatingCount ? ` (${biz.userRatingCount})` : ''}
                                </span>
                              )}
                              {(biz.mobile || biz.phone) && (
                                <span className="text-emerald-400 flex items-center gap-0.5">
                                  <Phone className="h-3 w-3" /> {biz.mobile || biz.phone}
                                </span>
                              )}
                              {biz.email && (
                                <span className="text-blue-400 flex items-center gap-0.5">
                                  <Mail className="h-3 w-3" /> {biz.email}
                                </span>
                              )}
                              {biz.website && (
                                <a
                                  href={biz.website.startsWith('http') ? biz.website : `https://${biz.website}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={(e) => e.stopPropagation()}
                                  className="text-sky-400 hover:underline flex items-center gap-0.5 truncate max-w-[160px]"
                                >
                                  <Globe className="h-3 w-3 shrink-0" />
                                  <span className="truncate">{biz.website.replace(/^https?:\/\//, '')}</span>
                                </a>
                              )}
                            </div>

                            <div className="mt-2 flex items-center gap-1.5">
                              {isAdded ? (
                                <span className="flex-1 py-1 px-2 rounded bg-emerald-500/20 text-emerald-300 text-[11px] font-bold text-center flex items-center justify-center gap-1">
                                  <Check className="h-3.5 w-3.5" /> Aggiunta in Da Contattare
                                </span>
                              ) : (
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleImportSingleDiscovered(biz);
                                  }}
                                  className="flex-1 py-1 px-2 rounded bg-emerald-500 hover:bg-emerald-400 text-black text-[11px] font-black flex items-center justify-center gap-1 transition-colors"
                                >
                                  <Plus className="h-3.5 w-3.5" />
                                  <span>Aggiungi a Da Contattare</span>
                                </button>
                              )}

                              <a
                                href={
                                  biz.googleMapsUri ||
                                  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                                    `${biz.name} ${biz.address} ${biz.zone}`
                                  )}`
                                }
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={(e) => e.stopPropagation()}
                                className="py-1 px-2 rounded bg-white/5 hover:bg-white/10 text-gray-300 text-[11px]"
                                title="Verifica su Google Maps"
                              >
                                <ExternalLink className="h-3 w-3" />
                              </a>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}
          </div>
        </aside>

        {/* Right Interactive Map Area */}
        <div className={`relative flex-1 min-h-[260px] bg-[#090a0c] ${tileTheme === 'dark' ? 'southdv-map-dark-tiles' : ''}`}>
          <div ref={mapContainerRef} className="absolute inset-0 z-0" />

          {/* Floating Top-Left Legend */}
          <div className="pointer-events-auto absolute top-3 left-3 z-[400] hidden sm:flex items-center gap-2.5 rounded-xl bg-[#090a0c]/85 backdrop-blur-md border border-brand-border px-3 py-1.5 text-[10px] text-gray-300 shadow-lg">
            <span className="flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-full bg-amber-500 inline-block" />
              Da Contattare
            </span>
            <span className="flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-full bg-[#1c9cf0] inline-block" />
              Contattati
            </span>
            <span className="flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-full bg-purple-500 inline-block" />
              Bozza
            </span>
            <span className="flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 border border-dashed border-white inline-block" />
              Nuove Simili (+)
            </span>
          </div>

          {/* Floating Quick Re-Search Here button when user browses map */}
          <div className="pointer-events-auto absolute top-3 right-3 z-[400] flex items-center gap-2">
            <button
              onClick={() => {
                setUseViewportCenter(true);
                setShowDiscoverBar(true);
                setTimeout(() => handleDiscoverSimilar(), 30);
              }}
              disabled={isDiscovering}
              className="flex items-center gap-1.5 rounded-xl bg-[#090a0c]/90 hover:bg-emerald-500 hover:text-black backdrop-blur-md border border-emerald-500/40 px-3 py-1.5 text-[11px] font-bold text-emerald-300 shadow-lg transition-all"
              title="Cerca aziende simili al centro attuale della mappa"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isDiscovering ? 'animate-spin' : ''}`} />
              <span>Cerca in questa zona</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
