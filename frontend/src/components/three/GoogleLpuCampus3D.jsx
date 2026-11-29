import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AltitudeMode,
  APILoadingStatus,
  APIProvider,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Map3D,
  MapMode,
  Marker3D,
  Pin,
  Popover,
  useApiLoadingStatus,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import {
  AlertTriangle,
  ExternalLink,
  Loader2,
  MapPin,
  Radar,
  Star,
} from 'lucide-react';

function isQuotaError(err) {
  const text = String(err instanceof Error ? err.message : err || '');
  return (
    text.includes('RESOURCE_EXHAUSTED') ||
    text.includes('OVER_QUERY_LIMIT') ||
    text.includes('429') ||
    text.toLowerCase().includes('quota')
  );
}

const CampusViewportInner = ({
  renderSurface,
  basemapMode,
  cameraPreset,
  hologramHudEnabled,
  selectedLandmarkId,
  onSelectLandmark,
  onCampusResolved,
  onFallbackTo2D,
}) => {
  const apiStatus = useApiLoadingStatus();
  const placesLib = useMapsLibrary('places');

  const map3dRef = useRef(null);
  const [landmarks, setLandmarks] = useState([]);
  const [primaryCampus, setPrimaryCampus] = useState(null);
  const [placesError, setPlacesError] = useState(null);
  const [isFetchingPlaces, setIsFetchingPlaces] = useState(true);
  const [map3dFailed, setMap3dFailed] = useState(false);
  const [isMap3DSteady, setIsMap3DSteady] = useState(false);
  const [show3DTimeoutHint, setShow3DTimeoutHint] = useState(false);

  // Interactive 3D & 2D marker references stored in non-stateful refs (prevents infinite ref-callback render loops)
  const marker3dRefs = useRef({});
  const marker2dRefs = useRef({});
  const marker3dRefCallbacks = useRef({});
  const marker2dRefCallbacks = useRef({});

  // Check hardware WebGL2 availability for Photorealistic 3D Map Tiles (CF3)
  const canRender3DTiles = React.useMemo(() => {
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl2');
      if (!gl) return false;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      const isSoftware = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      return !isSoftware;
    } catch {
      return false;
    }
  }, []);

  // Fetch Lovely Professional University & campus landmarks dynamically via Places API (New)
  useEffect(() => {
    if (!placesLib) return;
    let cancelled = false;

    const loadCampusPlaces = async () => {
      setIsFetchingPlaces(true);
      setPlacesError(null);

      try {
        const primaryResponse = await placesLib.Place.searchByText({
          textQuery: 'Lovely Professional University, Phagwara, Punjab, India',
          fields: [
            'id',
            'displayName',
            'formattedAddress',
            'location',
            'rating',
            'userRatingCount',
            'photos',
            'googleMapsURI',
            'primaryTypeDisplayName',
          ],
          language: 'en-US',
          region: 'IN',
          maxResultCount: 1,
          internalUsageAttributionIds: ['gmp_mcp_codeassist_v1_aistudio'],
        });

        if (cancelled) return;

        const mainPlace = primaryResponse.places?.[0];
        if (!mainPlace || !mainPlace.location) {
          setPlacesError('Unable to resolve Lovely Professional University coordinates from Google Places.');
          setIsFetchingPlaces(false);
          return;
        }

        const mainLoc = mainPlace.location.toJSON();
        const mainPhoto = mainPlace.photos?.[0];
        const primaryItem = {
          id: mainPlace.id,
          displayName: mainPlace.displayName || 'Lovely Professional University',
          formattedAddress: mainPlace.formattedAddress || '',
          location: mainLoc,
          primaryTypeDisplayName: mainPlace.primaryTypeDisplayName || 'University Campus',
          rating: mainPlace.rating ?? null,
          userRatingCount: mainPlace.userRatingCount ?? null,
          googleMapsURI: mainPlace.googleMapsURI ?? null,
          photoUri: mainPhoto ? mainPhoto.getURI({ maxWidth: 420 }) : null,
          photoAttributions:
            mainPhoto?.authorAttributions?.map((a) => ({
              displayName: a.displayName,
              uri: a.uri,
            })) || [],
          attributions:
            mainPlace.attributions?.map((a) => ({
              provider: a.provider,
              providerURI: a.providerURI,
            })) || [],
        };

        // Secondary discovery for real campus landmarks around Lovely Professional University
        let discoveredList = [primaryItem];
        try {
          const nearbyResponse = await placesLib.Place.searchByText({
            textQuery: 'Lovely Professional University Block Mall Gate Library Auditorium',
            fields: [
              'id',
              'displayName',
              'formattedAddress',
              'location',
              'rating',
              'userRatingCount',
              'photos',
              'googleMapsURI',
              'primaryTypeDisplayName',
            ],
            locationBias: {
              center: mainLoc,
              radius: 1600,
            },
            language: 'en-US',
            region: 'IN',
            maxResultCount: 8,
            internalUsageAttributionIds: ['gmp_mcp_codeassist_v1_aistudio'],
          });

          if (!cancelled && nearbyResponse.places?.length) {
            const seen = { [primaryItem.id]: true };
            nearbyResponse.places.forEach((p) => {
              if (!p.location || !p.id || seen[p.id]) return;
              seen[p.id] = true;
              const pLoc = p.location.toJSON();
              const pPhoto = p.photos?.[0];
              discoveredList.push({
                id: p.id,
                displayName: p.displayName || 'Campus Facility',
                formattedAddress: p.formattedAddress || '',
                location: pLoc,
                primaryTypeDisplayName: p.primaryTypeDisplayName || undefined,
                rating: p.rating ?? null,
                userRatingCount: p.userRatingCount ?? null,
                googleMapsURI: p.googleMapsURI ?? null,
                photoUri: pPhoto ? pPhoto.getURI({ maxWidth: 360 }) : null,
                photoAttributions:
                  pPhoto?.authorAttributions?.map((a) => ({
                    displayName: a.displayName,
                    uri: a.uri,
                  })) || [],
                attributions:
                  p.attributions?.map((a) => ({
                    provider: a.provider,
                    providerURI: a.providerURI,
                  })) || [],
              });
            });
          }
        } catch (nearbyErr) {
          if (isQuotaError(nearbyErr)) {
            window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
          }
        }

        if (cancelled) return;
        setPrimaryCampus(primaryItem);
        setLandmarks(discoveredList);
        onCampusResolved(
          {
            placeId: primaryItem.id,
            displayName: primaryItem.displayName,
            formattedAddress: primaryItem.formattedAddress,
            lat: primaryItem.location.lat,
            lng: primaryItem.location.lng,
            rating: primaryItem.rating,
            userRatingCount: primaryItem.userRatingCount,
            googleMapsURI: primaryItem.googleMapsURI,
          },
          discoveredList
        );
      } catch (err) {
        if (isQuotaError(err)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        if (!cancelled) {
          const reason = err instanceof Error ? err.message : '';
          setPlacesError(
            reason
              ? `Unable to load Google Places campus data (${reason}).`
              : 'Unable to load Google Places campus data. Please check your network or API quota.'
          );
        }
      } finally {
        if (!cancelled) setIsFetchingPlaces(false);
      }
    };

    void loadCampusPlaces();
    return () => {
      cancelled = true;
    };
  }, [placesLib]);

  // Auto-switch to 2D Google Satellite if hardware WebGL2 is unavailable
  useEffect(() => {
    if (!canRender3DTiles && renderSurface === '3d') {
      onFallbackTo2D();
    }
  }, [canRender3DTiles, renderSurface, onFallbackTo2D]);

  // Watchdog hint if Photorealistic 3D Tiles take too long or fail silently
  useEffect(() => {
    if (renderSurface !== '3d' || !canRender3DTiles || map3dFailed || isMap3DSteady) {
      setShow3DTimeoutHint(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setShow3DTimeoutHint(true);
    }, 6000);
    return () => window.clearTimeout(timer);
  }, [renderSurface, canRender3DTiles, map3dFailed, isMap3DSteady]);

  // Smoothly fly camera when cameraPreset or selected landmark changes
  useEffect(() => {
    const controller = map3dRef.current;
    if (!controller || !primaryCampus || renderSurface !== '3d' || map3dFailed || !canRender3DTiles) return;

    const targetPlace =
      landmarks.find((l) => l.id === selectedLandmarkId) || primaryCampus;

    if (cameraPreset === 'orbit') {
      controller.flyCameraAround({
        camera: {
          center: { ...targetPlace.location, altitude: 45 },
          range: 920,
          tilt: 64,
          heading: 20,
        },
        durationMillis: 24000,
        rounds: 1,
      });
      return;
    }

    controller.stopCameraAnimation();
    if (cameraPreset === 'overview') {
      controller.flyCameraTo({
        endCamera: {
          center: { ...primaryCampus.location, altitude: 55 },
          range: 1180,
          tilt: 62,
          heading: 28,
        },
        durationMillis: 1400,
      });
    } else if (cameraPreset === 'flyover') {
      controller.flyCameraTo({
        endCamera: {
          center: { ...targetPlace.location, altitude: 40 },
          range: 420,
          tilt: 72,
          heading: 115,
        },
        durationMillis: 1400,
      });
    } else if (cameraPreset === 'topdown') {
      controller.flyCameraTo({
        endCamera: {
          center: { ...primaryCampus.location, altitude: 60 },
          range: 1450,
          tilt: 10,
          heading: 0,
        },
        durationMillis: 1200,
      });
    }
  }, [cameraPreset, selectedLandmarkId, primaryCampus, renderSurface, map3dFailed, canRender3DTiles]);

  const getMarker3DRefCallback = useCallback((id) => {
    if (!marker3dRefCallbacks.current[id]) {
      marker3dRefCallbacks.current[id] = (el) => {
        if (
          el &&
          typeof google !== 'undefined' &&
          google.maps?.maps3d?.Marker3DInteractiveElement &&
          el instanceof google.maps.maps3d.Marker3DInteractiveElement
        ) {
          marker3dRefs.current[id] = el;
        } else {
          delete marker3dRefs.current[id];
        }
      };
    }
    return marker3dRefCallbacks.current[id];
  }, []);

  const getMarker2DRefCallback = useCallback((id) => {
    if (!marker2dRefCallbacks.current[id]) {
      marker2dRefCallbacks.current[id] = (el) => {
        if (el) {
          marker2dRefs.current[id] = el;
        } else {
          delete marker2dRefs.current[id];
        }
      };
    }
    return marker2dRefCallbacks.current[id];
  }, []);

  if (apiStatus === APILoadingStatus.FAILED || apiStatus === APILoadingStatus.AUTH_FAILURE) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-slate-950 text-slate-200 p-6 text-center space-y-3">
        <AlertTriangle className="w-8 h-8 text-amber-400" />
        <div className="text-sm font-bold">Google Maps Platform Could Not Initialize</div>
        <p className="text-xs text-slate-400 max-w-md">
          Unable to load Google Maps 3D campus imagery. Please verify your network connection or API key settings.
        </p>
      </div>
    );
  }

  if (isFetchingPlaces || !primaryCampus) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-slate-950 text-slate-200 p-6 text-center space-y-3">
        {placesError ? (
          <>
            <AlertTriangle className="w-8 h-8 text-amber-400" />
            <div className="text-sm font-bold">Campus Location Unavailable</div>
            <p className="text-xs text-slate-400 max-w-md">{placesError}</p>
          </>
        ) : (
          <>
            <Loader2 className="w-7 h-7 text-amber-400 animate-spin" />
            <div className="text-sm font-semibold">Locating Lovely Professional University via Google Maps...</div>
            <p className="text-xs text-slate-400">
              Streaming live campus coordinates and photorealistic 3D tiles
            </p>
          </>
        )}
      </div>
    );
  }

  const activeLandmark = landmarks.find((l) => l.id === selectedLandmarkId) || null;
  const effectiveSurface =
    renderSurface === '3d' && canRender3DTiles && !map3dFailed ? '3d' : '2d';

  const renderPlaceCardContent = (place) => (
    <div className="p-2.5 max-w-[260px] text-slate-900 space-y-2">
      {place.photoUri && (
        <div className="space-y-1">
          <img
            src={place.photoUri}
            alt={place.displayName}
            className="w-full h-24 object-cover rounded-lg border border-slate-200"
          />
          {place.photoAttributions && place.photoAttributions.length > 0 && (
            <div className="text-[10px] text-slate-500 truncate">
              Photo:{' '}
              {place.photoAttributions.map((attr, idx) => (
                <span key={idx}>
                  {idx > 0 ? ', ' : ''}
                  {attr.uri ? (
                    <a
                      href={attr.uri}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline hover:text-slate-700"
                    >
                      {attr.displayName}
                    </a>
                  ) : (
                    attr.displayName
                  )}
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      <div>
        <div className="text-[10px] uppercase tracking-wider font-semibold text-amber-700">
          {place.primaryTypeDisplayName || 'LPU Campus Location'}
        </div>
        <div className="text-sm font-bold leading-snug text-slate-900 mt-0.5">
          {place.displayName}
        </div>
        {place.formattedAddress && (
          <div className="text-[11px] text-slate-600 mt-0.5 leading-snug">
            {place.formattedAddress}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between text-[11px] pt-1 border-t border-slate-200">
        {place.rating ? (
          <span className="inline-flex items-center gap-1 font-semibold text-slate-800 font-mono">
            <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
            <span>{place.rating.toFixed(1)}</span>
            {place.userRatingCount && (
              <span className="text-slate-500 font-normal">
                ({place.userRatingCount.toLocaleString()})
              </span>
            )}
          </span>
        ) : (
          <span className="font-mono text-[10px] text-slate-500">
            {place.location.lat.toFixed(4)}°N, {place.location.lng.toFixed(4)}°E
          </span>
        )}

        {place.googleMapsURI && (
          <a
            href={place.googleMapsURI}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-800 font-semibold"
          >
            <span>Google Maps</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        )}
      </div>

      {place.attributions && place.attributions.length > 0 && (
        <div className="text-[10px] text-slate-500 border-t border-slate-100 pt-1">
          Source:{' '}
          {place.attributions.map((a, idx) => (
            <span key={idx}>
              {idx > 0 ? ', ' : ''}
              {a.providerURI ? (
                <a
                  href={a.providerURI}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline"
                >
                  {a.provider || 'Data Provider'}
                </a>
              ) : (
                a.provider || 'Data Provider'
              )}
            </span>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div className="relative w-full h-full">
      {effectiveSurface === '3d' ? (
        <Map3D
          ref={map3dRef}
          mode={basemapMode === 'SATELLITE' ? MapMode.SATELLITE : MapMode.HYBRID}
          defaultCenter={{
            lat: primaryCampus.location.lat,
            lng: primaryCampus.location.lng,
            altitude: 55,
          }}
          defaultRange={1180}
          defaultHeading={28}
          defaultTilt={62}
          defaultRoll={0}
          internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
          onSteadyChange={(e) => {
            if (e.detail.isSteady) {
              setIsMap3DSteady(true);
              setShow3DTimeoutHint(false);
            }
          }}
          onError={() => {
            setMap3dFailed(true);
            onFallbackTo2D();
          }}
          style={{ width: '100%', height: '100%', display: 'block' }}
        >
          {landmarks.map((place, index) => {
            const isPrimary = place.id === primaryCampus.id;
            const isSelected = place.id === selectedLandmarkId;
            return (
              <Marker3D
                key={place.id}
                ref={getMarker3DRefCallback(place.id)}
                position={{
                  lat: place.location.lat,
                  lng: place.location.lng,
                  altitude: isPrimary ? 38 : 24,
                }}
                altitudeMode={AltitudeMode.RELATIVE_TO_GROUND}
                extruded
                title={place.displayName}
                onClick={() => onSelectLandmark(place.id)}
              >
                <Pin
                  background={isSelected ? '#f59e0b' : isPrimary ? '#ea580c' : '#0284c7'}
                  borderColor={isSelected ? '#fef3c7' : '#ffffff'}
                  glyphColor="#ffffff"
                  glyphText={isPrimary ? 'LPU' : String(index)}
                  scale={isPrimary ? 1.2 : 1.0}
                />
              </Marker3D>
            );
          })}

          {activeLandmark && (
            <Popover
              open
              {...(marker3dRefs.current[activeLandmark.id]
                ? { anchor: marker3dRefs.current[activeLandmark.id] }
                : {
                    position: { ...activeLandmark.location, altitude: 38 },
                    altitudeMode: AltitudeMode.RELATIVE_TO_GROUND,
                  })}
              onClose={() => onSelectLandmark(null)}
            >
              {renderPlaceCardContent(activeLandmark)}
            </Popover>
          )}
        </Map3D>
      ) : (
        <GoogleMap
          mapId="DEMO_MAP_ID"
          defaultCenter={primaryCampus.location}
          defaultZoom={16}
          mapTypeId={basemapMode === 'SATELLITE' ? 'satellite' : 'hybrid'}
          tilt={45}
          gestureHandling="greedy"
          internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
          style={{ width: '100%', height: '100%', display: 'block' }}
        >
          {landmarks.map((place, index) => {
            const isPrimary = place.id === primaryCampus.id;
            const isSelected = place.id === selectedLandmarkId;
            return (
              <AdvancedMarker
                key={place.id}
                ref={getMarker2DRefCallback(place.id)}
                position={place.location}
                title={place.displayName}
                onClick={() => onSelectLandmark(place.id)}
              >
                <Pin
                  background={isSelected ? '#f59e0b' : isPrimary ? '#ea580c' : '#0284c7'}
                  borderColor={isSelected ? '#fef3c7' : '#ffffff'}
                  glyphColor="#ffffff"
                  glyphText={isPrimary ? 'LPU' : String(index)}
                />
              </AdvancedMarker>
            );
          })}

          {activeLandmark && (
            <InfoWindow
              anchor={marker2dRefs.current[activeLandmark.id] || undefined}
              position={
                marker2dRefs.current[activeLandmark.id]
                  ? undefined
                  : activeLandmark.location
              }
              onCloseClick={() => onSelectLandmark(null)}
            >
              {renderPlaceCardContent(activeLandmark)}
            </InfoWindow>
          )}
        </GoogleMap>
      )}

      {show3DTimeoutHint && effectiveSurface === '3d' && (
        <div className="absolute top-16 right-4 z-20 bg-slate-950/92 border border-amber-500/50 rounded-xl px-3 py-2 text-[11px] text-slate-200 shadow-lg flex items-center gap-2.5">
          <span>3D tiles unavailable on this browser?</span>
          <button
            type="button"
            onClick={onFallbackTo2D}
            className="px-2 py-1 rounded-md bg-amber-500 text-slate-950 font-bold hover:bg-amber-400 cursor-pointer"
          >
            Switch to 2D Satellite
          </button>
        </div>
      )}

      {/* Optional Holographic Geodetic Scan HUD Overlay (Non-blocking, zero backdrop-filter over WebGL) */}
      {hologramHudEnabled && (
        <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
          {/* Holographic corner frame brackets */}
          <div className="absolute top-16 left-4 w-8 h-8 border-t-2 border-l-2 border-cyan-400/70" />
          <div className="absolute top-16 right-4 w-8 h-8 border-t-2 border-r-2 border-cyan-400/70" />
          <div className="absolute bottom-24 left-4 w-8 h-8 border-b-2 border-l-2 border-cyan-400/70" />
          <div className="absolute bottom-24 right-4 w-8 h-8 border-b-2 border-r-2 border-cyan-400/70" />

          {/* Subtle SVG Holographic Geodetic Crosshair */}
          <svg
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-56 h-56 opacity-45"
            viewBox="0 0 200 200"
            fill="none"
          >
            <circle cx="100" cy="100" r="84" stroke="#38bdf8" strokeWidth="1" strokeDasharray="6 6" />
            <circle cx="100" cy="100" r="56" stroke="#f59e0b" strokeWidth="1" strokeDasharray="3 5" />
            <path d="M100 8 V30 M100 170 V192 M8 100 H30 M170 100 H192" stroke="#38bdf8" strokeWidth="1.5" />
          </svg>

          {/* Static Hologram Verification Coordinates Strip */}
          <div className="absolute top-20 left-4 bg-slate-950/85 border border-cyan-500/40 rounded-lg px-3 py-1.5 text-[11px] font-mono text-cyan-200 space-y-0.5">
            <div className="flex items-center gap-1.5 text-cyan-400 font-bold">
              <Radar className="w-3.5 h-3.5" />
              <span>HOLOGRAPHIC CAMPUS TELEMETRY</span>
            </div>
            <div>
              TARGET: {primaryCampus.location.lat.toFixed(5)}°N, {primaryCampus.location.lng.toFixed(5)}°E
            </div>
            <div className="text-[10px] text-amber-300">
              PLACE_ID: {primaryCampus.id} · {landmarks.length} VERIFIED PINS
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export const GoogleLpuCampus3D = ({
  apiKey,
  onSwitchToHologram,
  ...rest
}) => {
  if (!apiKey) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-slate-950 text-slate-200 p-6 text-center space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center">
          <MapPin className="w-8 h-8 text-amber-400" />
        </div>
        <div className="space-y-1">
          <div className="text-base font-bold text-white">Google Maps API Key Required for 3D Photorealistic Tiles</div>
          <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
            To stream live photorealistic Google 3D Tiles for Lovely Professional University, add <code className="font-mono text-amber-300 bg-slate-900 px-1.5 py-0.5 rounded border border-slate-800">VITE_GOOGLE_MAPS_API_KEY</code> to your <code className="font-mono text-slate-300">.env</code> file.
          </p>
        </div>
        {onSwitchToHologram && (
          <button
            type="button"
            onClick={onSwitchToHologram}
            className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs flex items-center gap-2 cursor-pointer shadow-lg shadow-cyan-500/20 transition-all hover:scale-105"
          >
            <Radar className="w-4 h-4" />
            <span>View 3D Security Hologram (Offline Available)</span>
          </button>
        )}
      </div>
    );
  }

  return (
    <APIProvider
      apiKey={apiKey}
      version="beta"
      libraries={['maps3d', 'places', 'marker']}
      language="en"
      region="IN"
    >
      <CampusViewportInner {...rest} />
    </APIProvider>
  );
};

