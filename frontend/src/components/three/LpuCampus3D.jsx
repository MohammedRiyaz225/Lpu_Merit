import React, { useCallback, useEffect, useState } from 'react';
import {
  Building2,
  Camera,
  ChevronDown,
  ChevronUp,
  Compass,
  ExternalLink,
  Globe,
  Layers,
  Loader2,
  MapPin,
  Moon,
  Orbit,
  Radar,
  ShieldCheck,
  Sparkles,
  Sun,
  Sunset,
  X,
} from 'lucide-react';
import { GoogleLpuCampus3D } from './GoogleLpuCampus3D';
import { HologramSeal3D } from './HologramSeal3D';
import { ErrorBoundary } from '../common/ErrorBoundary';

export const LpuCampus3D = ({
  onClose,
  studentName,
  registrationNo,
}) => {
  const envKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';
  const [mapsApiKey, setMapsApiKey] = useState(envKey);
  const [isLoadingKey, setIsLoadingKey] = useState(!envKey);

  const [viewMode, setViewMode] = useState('campus');
  const [renderSurface, setRenderSurface] = useState('3d');
  const [basemapMode, setBasemapMode] = useState('HYBRID');
  const [cameraPreset, setCameraPreset] = useState('overview');
  const [hologramPreset, setHologramPreset] = useState('seal');
  const [hologramHudEnabled, setHologramHudEnabled] = useState(true);
  const [lightingPreset, setLightingPreset] = useState('golden');
  const [explodedVal, setExplodedVal] = useState(0);
  const [selectedLandmarkId, setSelectedLandmarkId] = useState(null);
  const [campusInfo, setCampusInfo] = useState(null);
  const [landmarks, setLandmarks] = useState([]);
  const [isDockCollapsed, setIsDockCollapsed] = useState(false);
  const [isGroundingOpen, setIsGroundingOpen] = useState(false);
  const [groundingLoading, setGroundingLoading] = useState(false);
  const [groundingError, setGroundingError] = useState(null);
  const [groundingQuery, setGroundingQuery] = useState(
    'Main campus gates, central library, academic blocks, and nearby transit at Lovely Professional University'
  );
  const [groundingResult, setGroundingResult] = useState(null);

  // Resolve runtime-injected Google Maps API key if not present in Vite build env
  useEffect(() => {
    if (envKey) {
      setMapsApiKey(envKey);
      setIsLoadingKey(false);
      return;
    }

    let cancelled = false;
    fetch('/api/maps-config')
      .then((res) => (res.ok ? res.json() : { apiKey: '' }))
      .then((data) => {
        if (!cancelled) {
          setMapsApiKey(data.apiKey || '');
        }
      })
      .catch(() => {
        if (!cancelled) {
          setMapsApiKey('');
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoadingKey(false);
      });

    return () => {
      cancelled = true;
    };
  }, [envKey]);

  const handleCampusResolved = useCallback(
    (info, discovered) => {
      setCampusInfo(info);
      setLandmarks(discovered);
    },
    []
  );

  const handleFallbackTo2D = useCallback(() => {
    setRenderSurface('2d');
  }, []);

  const fetchCampusGrounding = useCallback(
    async (customQuery) => {
      const q = (customQuery ?? groundingQuery).trim();
      if (!q) return;
      setGroundingLoading(true);
      setGroundingError(null);

      const searchBrowserPlaces = async () => {
        if (typeof google === 'undefined' || !google.maps?.importLibrary) {
          throw new Error('Google Maps Places service is still loading. Please try again in a moment.');
        }
        const placesLib = (await google.maps.importLibrary('places'));
        const textQuery = /lovely professional|lpu|phagwara|jalandhar/i.test(q)
          ? q
          : `${q} near Lovely Professional University, Phagwara, Punjab`;

        const { places } = await placesLib.Place.searchByText({
          textQuery,
          fields: [
            'id',
            'displayName',
            'formattedAddress',
            'location',
            'rating',
            'userRatingCount',
            'googleMapsURI',
            'primaryTypeDisplayName',
          ],
          ...(campusInfo
            ? {
                locationBias: {
                  center: { lat: campusInfo.lat, lng: campusInfo.lng },
                  radius: 4000,
                },
              }
            : {}),
          language: 'en-US',
          region: 'IN',
          maxResultCount: 6,
          internalUsageAttributionIds: ['gmp_mcp_codeassist_v1_aistudio'],
        });

        const mapped = (places || []).map((p) => ({
          title: p.displayName || 'Google Maps Location',
          uri:
            p.googleMapsURI ||
            `https://www.google.com/maps/search/?api=1&query=Google&query_place_id=${encodeURIComponent(p.id)}`,
          snippets: [
            p.primaryTypeDisplayName || '',
            p.formattedAddress || '',
            p.rating ? `Rated ${p.rating.toFixed(1)}/5 (${p.userRatingCount || 0} reviews)` : '',
          ].filter(Boolean),
        }));

        const summaryText =
          mapped.length > 0
            ? `Found ${mapped.length} live Google Maps locations matching "${q}":\n` +
              mapped
                .slice(0, 4)
                .map((p, idx) => `${idx + 1}. ${p.title}${p.snippets[1] ? ` — ${p.snippets[1]}` : ''}`)
                .join('\n')
            : `No matching Google Maps places found for "${q}" near Lovely Professional University.`;

        return { text: summaryText, places: mapped };
      };

      try {
        const res = await fetch('/api/campus-grounding', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            query: q,
            lat: campusInfo?.lat,
            lng: campusInfo?.lng,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || 'Maps Grounding unavailable');
        }

        if (data.useClientPlacesFallback || (!data.text && (!data.places || data.places.length === 0))) {
          const browserResult = await searchBrowserPlaces();
          setGroundingResult(browserResult);
        } else {
          setGroundingResult({
            text: data.text || '',
            places: Array.isArray(data.places) ? data.places : [],
          });
        }
      } catch (err) {
        try {
          const browserResult = await searchBrowserPlaces();
          setGroundingResult(browserResult);
          setGroundingError(null);
        } catch {
          setGroundingError(
            err instanceof Error ? err.message : 'Unable to fetch Maps Grounding insights.'
          );
        }
      } finally {
        setGroundingLoading(false);
      }
    },
    [groundingQuery, campusInfo]
  );

  return (
    <div className="relative w-full h-[640px] min-h-[640px] rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-xl bg-slate-950 select-none">
      {/* Main Viewport: Real Google Maps 3D Campus OR Interactive 3D Cryptographic Hologram */}
      {viewMode === 'campus' ? (
        isLoadingKey ? (
          <div className="w-full h-full flex flex-col items-center justify-center bg-slate-950 text-slate-200 gap-3">
            <Loader2 className="w-7 h-7 text-amber-400 animate-spin" />
            <div className="text-sm font-semibold">Initializing Google Maps 3D Campus...</div>
          </div>
        ) : (
          <ErrorBoundary
            fallbackTitle="Google 3D Campus View Unavailable"
            onReset={() => setRenderSurface('2d')}
          >
            <GoogleLpuCampus3D
              apiKey={mapsApiKey}
              renderSurface={renderSurface}
              basemapMode={basemapMode}
              cameraPreset={cameraPreset}
              hologramHudEnabled={hologramHudEnabled}
              selectedLandmarkId={selectedLandmarkId}
              onSelectLandmark={setSelectedLandmarkId}
              onCampusResolved={handleCampusResolved}
              onFallbackTo2D={handleFallbackTo2D}
              onSwitchToHologram={() => setViewMode('hologram')}
            />
          </ErrorBoundary>
        )
      ) : (
        <ErrorBoundary fallbackTitle="Security Hologram View Recovery">
          <HologramSeal3D
            lightingPreset={lightingPreset}
            cameraPreset={hologramPreset}
            explodedVal={explodedVal}
            campusInfo={campusInfo}
            studentName={studentName}
            registrationNo={registrationNo}
          />
        </ErrorBoundary>
      )}

      {/* Top Left: Scene Title & Verified Coordinate Breadcrumb (Zero backdrop-blur over WebGL) */}
      <div className="absolute top-3.5 left-3.5 z-20 flex items-center gap-2.5 bg-slate-950/92 border border-slate-700/90 rounded-xl px-3.5 py-2 text-white shadow-lg pointer-events-auto max-w-[calc(100%-290px)]">
        <div className="w-7 h-7 rounded-lg bg-amber-500/15 border border-amber-500/30 flex items-center justify-center shrink-0">
          {viewMode === 'campus' ? (
            <Globe className="w-4 h-4 text-amber-400" />
          ) : (
            <ShieldCheck className="w-4 h-4 text-cyan-400" />
          )}
        </div>
        <div className="min-w-0">
          <div className="text-xs font-bold leading-tight flex items-center gap-1.5 truncate">
            <span className="truncate">
              {viewMode === 'campus'
                ? campusInfo?.displayName || 'Lovely Professional University · Google 3D Campus'
                : 'LPU Merit360 · Cryptographic Verification Hologram'}
            </span>
            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 shrink-0">
              {viewMode === 'campus'
                ? renderSurface === '3d'
                  ? 'Google 3D Tiles'
                  : 'Google Satellite'
                : 'Three.js PBR'}
            </span>
          </div>
          <div className="text-[10px] text-slate-400 truncate font-mono mt-0.5">
            {campusInfo
              ? `${campusInfo.lat.toFixed(5)}°N, ${campusInfo.lng.toFixed(5)}°E · Place Verified`
              : 'Google Maps Platform · Live Geodetic Source'}
          </div>
        </div>
      </div>

      {/* Top Right: Mode Toggle & Close */}
      <div className="absolute top-3.5 right-3.5 z-20 flex items-center gap-2 pointer-events-auto">
        <div className="flex items-center p-1 bg-slate-950/92 border border-slate-700/90 rounded-xl shadow-lg text-xs">
          <button
            type="button"
            onClick={() => setViewMode('campus')}
            className={`px-3 py-1.5 rounded-lg font-semibold transition-colors flex items-center gap-1.5 cursor-pointer ${
              viewMode === 'campus'
                ? 'bg-amber-500 text-slate-950 shadow-xs'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Building2 className="w-3.5 h-3.5" />
            <span>Google 3D Campus</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('hologram')}
            className={`px-3 py-1.5 rounded-lg font-semibold transition-colors flex items-center gap-1.5 cursor-pointer ${
              viewMode === 'hologram'
                ? 'bg-cyan-400 text-slate-950 shadow-xs'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Security Hologram</span>
          </button>
        </div>

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="p-2 bg-slate-950/92 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700 rounded-xl transition-colors cursor-pointer"
            title="Close 3D Explorer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Unified Collapsible Bottom Control Dock (Compact <= 15% viewport, solid dark surface) */}
      <div
        className={`absolute bottom-3 left-1/2 -translate-x-1/2 z-20 w-[96%] max-w-4xl transition-transform duration-300 pointer-events-auto ${
          isDockCollapsed ? 'translate-y-[calc(100%-26px)]' : 'translate-y-0'
        }`}
      >
        <div className="flex justify-center -mb-px">
          <button
            type="button"
            onClick={() => setIsDockCollapsed(!isDockCollapsed)}
            className="px-4 py-0.5 bg-slate-950 border-t border-x border-slate-700 rounded-t-lg text-[11px] font-semibold text-slate-300 hover:text-white flex items-center gap-1 cursor-pointer shadow-md"
          >
            {isDockCollapsed ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
            <span>{isDockCollapsed ? 'Show Controls' : 'Hide Controls'}</span>
          </button>
        </div>

        <div className="bg-slate-950/95 border border-slate-700 rounded-xl px-3.5 py-2.5 shadow-2xl">
          {viewMode === 'campus' ? (
            <div className="flex flex-wrap items-center justify-between gap-2.5 text-xs">
              {/* Camera Flight Presets */}
              <div className="flex items-center gap-1">
                <span className="text-[11px] text-slate-400 flex items-center gap-1 font-semibold mr-1">
                  <Camera className="w-3.5 h-3.5" />
                  <span>Camera:</span>
                </span>
                {[
                  { id: 'overview', label: 'Overview' },
                  { id: 'flyover', label: 'Flyover' },
                  { id: 'topdown', label: 'Top-Down' },
                  { id: 'orbit', label: '360° Orbit' },
                ].map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setCameraPreset(preset.id)}
                    className={`px-2 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer flex items-center gap-1 ${
                      cameraPreset === preset.id
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 font-bold'
                        : 'text-slate-300 hover:text-white bg-slate-800/90'
                    }`}
                  >
                    {preset.id === 'orbit' && <Orbit className="w-3 h-3" />}
                    <span>{preset.label}</span>
                  </button>
                ))}
              </div>

              {/* Dynamic Campus Landmark Selector */}
              {landmarks.length > 0 && (
                <div className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <select
                    aria-label="Jump to Campus Landmark"
                    value={selectedLandmarkId || ''}
                    onChange={(e) => {
                      const nextId = e.target.value || null;
                      setSelectedLandmarkId(nextId);
                      if (nextId && cameraPreset === 'topdown') {
                        setCameraPreset('flyover');
                      }
                    }}
                    className="bg-slate-900 border border-slate-700 text-slate-200 text-[11px] rounded-md px-2 py-1 max-w-[190px] focus:outline-none focus:border-amber-500"
                  >
                    {landmarks.map((place) => (
                      <option key={place.id} value={place.id}>
                        {place.displayName}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Surface, Basemap & Hologram HUD Toggles */}
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    setRenderSurface((prev) => (prev === '3d' ? '2d' : '3d'))
                  }
                  className="px-2 py-1 rounded-md text-[11px] font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 flex items-center gap-1 cursor-pointer"
                  title="Switch between Google Photorealistic 3D Tiles and 2D Satellite Map"
                >
                  <Compass className="w-3 h-3 text-amber-400" />
                  <span>{renderSurface === '3d' ? '3D Tiles' : '2D Map'}</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setBasemapMode((prev) =>
                      prev === 'HYBRID' ? 'SATELLITE' : 'HYBRID'
                    )
                  }
                  className="px-2 py-1 rounded-md text-[11px] font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 flex items-center gap-1 cursor-pointer"
                  title="Toggle Hybrid Labels vs Pure Satellite Imagery"
                >
                  <Layers className="w-3 h-3 text-sky-400" />
                  <span>{basemapMode === 'HYBRID' ? 'Hybrid' : 'Satellite'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setHologramHudEnabled((prev) => !prev)}
                  className={`px-2 py-1 rounded-md text-[11px] font-semibold border flex items-center gap-1 cursor-pointer transition-colors ${
                    hologramHudEnabled
                      ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/50'
                      : 'bg-slate-800 text-slate-300 border-slate-700 hover:text-white'
                  }`}
                  title="Toggle Holographic Geodetic Scan HUD"
                >
                  <Radar className="w-3 h-3" />
                  <span>Holo HUD</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const next = !isGroundingOpen;
                    setIsGroundingOpen(next);
                    if (next && !groundingResult && !groundingLoading) {
                      void fetchCampusGrounding();
                    }
                  }}
                  className={`px-2 py-1 rounded-md text-[11px] font-semibold border flex items-center gap-1 cursor-pointer transition-colors ${
                    isGroundingOpen
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50'
                      : 'bg-slate-800 text-slate-300 border-slate-700 hover:text-white'
                  }`}
                  title="Ask Google Maps Grounding about LPU campus facilities & nearby transit"
                >
                  <Sparkles className="w-3 h-3" />
                  <span>Maps Guide</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
              {/* Hologram Camera Angle Presets */}
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] text-slate-400 flex items-center gap-1 font-semibold">
                  <Camera className="w-3.5 h-3.5" />
                  <span>Angle:</span>
                </span>
                {[
                  { id: 'seal', label: 'Seal Front' },
                  { id: 'oblique', label: 'Oblique Matrix' },
                  { id: 'zenith', label: 'Top Beacon' },
                ].map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setHologramPreset(preset.id)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                      hologramPreset === preset.id
                        ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-bold'
                        : 'text-slate-300 hover:text-white bg-slate-800'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              {/* Studio Lighting Presets */}
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] text-slate-400 font-semibold">Lighting:</span>
                <button
                  type="button"
                  onClick={() => setLightingPreset('day')}
                  className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                    lightingPreset === 'day'
                      ? 'bg-amber-500 text-slate-950 font-bold'
                      : 'text-slate-400 hover:text-white bg-slate-800'
                  }`}
                  title="Crisp Daylight"
                >
                  <Sun className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setLightingPreset('golden')}
                  className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                    lightingPreset === 'golden'
                      ? 'bg-amber-500 text-slate-950 font-bold'
                      : 'text-slate-400 hover:text-white bg-slate-800'
                  }`}
                  title="Golden Hour"
                >
                  <Sunset className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setLightingPreset('night')}
                  className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                    lightingPreset === 'night'
                      ? 'bg-cyan-400 text-slate-950 font-bold'
                      : 'text-slate-400 hover:text-white bg-slate-800'
                  }`}
                  title="Cyber Night"
                >
                  <Moon className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Exploded Layer Separation */}
              <div className="flex items-center gap-2">
                <span className="text-[11px] text-slate-400 flex items-center gap-1 font-semibold">
                  <Layers className="w-3.5 h-3.5" />
                  <span>Exploded:</span>
                </span>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.02"
                  value={explodedVal}
                  onChange={(e) => setExplodedVal(parseFloat(e.target.value))}
                  className="w-24 accent-cyan-400 h-1.5 bg-slate-700 rounded-lg cursor-pointer"
                />
                <span className="text-[10px] font-mono text-slate-400 w-8">
                  {Math.round(explodedVal * 100)}%
                </span>
              </div>
            </div>
          )}

          {/* Expandable Google Maps Grounding Drawer inside Bottom Dock */}
          {viewMode === 'campus' && isGroundingOpen && (
            <div className="mt-2.5 pt-2.5 border-t border-slate-800 space-y-2 text-xs text-slate-200">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void fetchCampusGrounding();
                }}
                className="flex items-center gap-2"
              >
                <input
                  type="text"
                  value={groundingQuery}
                  onChange={(e) => setGroundingQuery(e.target.value)}
                  placeholder="Ask about LPU buildings, hostels, gates, or nearby transit..."
                  className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-[11px] text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
                />
                <button
                  type="submit"
                  disabled={groundingLoading}
                  className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-slate-950 font-semibold text-[11px] cursor-pointer shrink-0"
                >
                  {groundingLoading ? 'Searching...' : 'Ask Maps AI'}
                </button>
              </form>

              {groundingError && (
                <div className="text-[11px] text-amber-300">{groundingError}</div>
              )}

              {groundingResult && (
                <div className="max-h-36 overflow-y-auto space-y-2 pr-1">
                  {groundingResult.text && (
                    <p className="text-[11px] leading-relaxed text-slate-300 whitespace-pre-line">
                      {groundingResult.text}
                    </p>
                  )}
                  {groundingResult.places.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {groundingResult.places.map((p, idx) => (
                        <a
                          key={`${p.title}-${idx}`}
                          href={p.uri || 'https://maps.google.com'}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-slate-900 border border-slate-700 hover:border-amber-500/60 text-[10px] text-sky-300 hover:text-sky-200"
                        >
                          <MapPin className="w-3 h-3 text-amber-400" />
                          <span>{p.title}</span>
                          <ExternalLink className="w-2.5 h-2.5" />
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

