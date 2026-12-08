import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ChevronDown, ChevronUp, RotateCw } from 'lucide-react';
import {
  ALL_PRELOAD_VIDEOS,
  getFloorDetails,
  SCENE_ORDER,
  SCENES,
  SceneId,
} from './data/samarTour';
import { InquiryModal } from './components/InquiryModal';
import { PanoramaViewer } from './components/PanoramaViewer';

export default function App() {
  const [currentSceneId, setCurrentSceneId] = useState<SceneId>('exterior');
  const [selectedFloor, setSelectedFloor] = useState<number>(11);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [activeVideoSrc, setActiveVideoSrc] = useState<string | null>(null);
  const [pendingScene, setPendingScene] = useState<SceneId | null>(null);
  const [isFading, setIsFading] = useState(false);
  const [inquiryOpen, setInquiryOpen] = useState(false);
  const [autoRotate, setAutoRotate] = useState(false);
  const fadeTimerRef = useRef<number | null>(null);

  const scene = SCENES[currentSceneId];
  const floorDetails = getFloorDetails(selectedFloor);

  useEffect(() => {
    return () => {
      if (fadeTimerRef.current) window.clearTimeout(fadeTimerRef.current);
    };
  }, []);

  const finishTransition = useCallback((targetId: SceneId) => {
    if (fadeTimerRef.current) {
      window.clearTimeout(fadeTimerRef.current);
      fadeTimerRef.current = null;
    }
    setActiveVideoSrc(null);
    setPendingScene(null);
    setCurrentSceneId(targetId);
    window.setTimeout(() => {
      setIsFading(false);
      setIsTransitioning(false);
    }, 180);
  }, []);

  const goToScene = useCallback(
    (targetId: SceneId, videoSrc?: string) => {
      if (targetId === currentSceneId || isTransitioning) return;

      setIsTransitioning(true);
      setPendingScene(targetId);

      if (videoSrc) {
        setActiveVideoSrc(videoSrc);
      } else {
        setIsFading(true);
        fadeTimerRef.current = window.setTimeout(() => {
          finishTransition(targetId);
        }, 340);
      }
    },
    [currentSceneId, isTransitioning, finishTransition]
  );

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#060911]">
      {/* Hidden Preloaded Videos for Instant Zero-Flicker Playback */}
      <div className="hidden" aria-hidden="true">
        {ALL_PRELOAD_VIDEOS.map((src) => (
          <video key={src} src={src} preload="auto" muted playsInline />
        ))}
      </div>

      {/* Interactive 360° Real-Photo Panorama Viewer */}
      <div
        className={`absolute inset-0 transition-opacity duration-500 ${
          isFading ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <PanoramaViewer imageSrc={scene.imageSrc} autoRotate={autoRotate} />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/35" />
      </div>

      {/* Seamless Real Transition Video Layer */}
      {activeVideoSrc && pendingScene && (
        <div className="absolute inset-0 z-20 bg-black">
          <video
            key={activeVideoSrc}
            src={activeVideoSrc}
            autoPlay
            muted
            playsInline
            onEnded={() => finishTransition(pendingScene)}
            onError={() => {
              setActiveVideoSrc(null);
              setIsFading(true);
              fadeTimerRef.current = window.setTimeout(() => {
                finishTransition(pendingScene);
              }, 300);
            }}
            className="h-full w-full object-cover"
          />
        </div>
      )}

      {/* ==================== TOP BAR (SAMAR STYLE) ==================== */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-30 flex items-center justify-between px-5 py-5 sm:px-8">
        {/* Top-Left: Back to Exterior (when inside a room) */}
        <div className="w-40">
          {!isTransitioning && currentSceneId !== 'exterior' && (
            <button
              onClick={() => goToScene('exterior')}
              className="pointer-events-auto frosted-pill flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium text-white/95 transition hover:bg-white/15"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Exterior
            </button>
          )}
        </div>

        {/* Top-Center: Brand Mark */}
        <button
          onClick={() => goToScene('exterior')}
          className="pointer-events-auto text-center transition hover:opacity-85"
        >
          <div className="text-base font-semibold tracking-[0.38em] text-white drop-shadow">
            SAMAR
          </div>
          <div className="text-[9px] tracking-[0.42em] text-white/75 drop-shadow">
            RESIDENCES
          </div>
        </button>

        {/* Top-Right: 360 Auto-Pan + Request Inquiry */}
        <div className="flex w-40 items-center justify-end gap-2 sm:w-56">
          <button
            onClick={() => setAutoRotate((v) => !v)}
            title="Toggle 360° Auto-Rotate"
            className={`pointer-events-auto frosted-pill hidden items-center gap-1.5 rounded-full px-3 py-2 text-[11px] font-medium transition sm:flex ${
              autoRotate ? 'border-sky-400/70 text-sky-300' : 'text-white/80 hover:text-white'
            }`}
          >
            <RotateCw className={`h-3.5 w-3.5 ${autoRotate ? 'animate-spin' : ''}`} />
            360°
          </button>
          <button
            onClick={() => setInquiryOpen(true)}
            className="pointer-events-auto rounded-full bg-sky-500/90 px-4 py-2 text-xs font-medium text-white shadow-lg shadow-sky-500/25 backdrop-blur-md transition hover:bg-sky-400 whitespace-nowrap"
          >
            Request Inquiry
          </button>
        </div>
      </header>

      {/* ==================== EXTERIOR: CHOOSE YOUR FLOOR CARD ==================== */}
      {!isTransitioning && currentSceneId === 'exterior' && (
        <>
          <div className="pointer-events-none fixed inset-y-0 right-5 z-20 flex items-center sm:right-10">
            <div className="pointer-events-auto frosted-card w-72 rounded-2xl p-6 text-white">
              <div className="text-xs font-medium text-white/75">Choose your floor</div>

              <div className="mt-3 flex items-center justify-between">
                <div>
                  <div className="text-[11px] uppercase tracking-wider text-white/55">Floor</div>
                  <div className="font-serif text-5xl font-medium leading-none text-white">
                    {selectedFloor}
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <button
                    onClick={() => setSelectedFloor((f) => Math.min(24, f + 1))}
                    aria-label="Floor up"
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/20 bg-white/10 text-white transition hover:bg-white/20"
                  >
                    <ChevronUp className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => setSelectedFloor((f) => Math.max(4, f - 1))}
                    aria-label="Floor down"
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/20 bg-white/10 text-white transition hover:bg-white/20"
                  >
                    <ChevronDown className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="mt-4 border-t border-white/15 pt-3 text-xs text-white/75">
                {floorDetails.unitType} • {floorDetails.sqft} • {floorDetails.beds}
              </div>

              <button
                onClick={() =>
                  goToScene('living', SCENES.exterior.nextAction?.videoSrc)
                }
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-sky-500 px-4 py-3 text-xs font-semibold tracking-wide text-white shadow-lg shadow-sky-500/30 transition hover:bg-sky-400 active:scale-[0.98]"
              >
                Explore Floor
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="pointer-events-none fixed inset-x-0 bottom-6 z-20 flex justify-center">
            <div className="frosted-pill rounded-full px-4 py-1.5 text-[11px] tracking-wide text-white/80">
              Drag to Rotate 360° • Scroll to Zoom
            </div>
          </div>
        </>
      )}

      {/* ==================== INTERIOR: CLEAN ROOM PILLS ==================== */}
      {!isTransitioning && currentSceneId !== 'exterior' && (
        <>
          {/* Bottom-Left: Subtle Room Name */}
          <div className="pointer-events-none fixed bottom-7 left-6 z-20 sm:left-8">
            <div className="text-[10px] uppercase tracking-[0.26em] text-white/65">
              FLOOR {selectedFloor}
            </div>
            <div className="font-serif text-3xl text-white drop-shadow sm:text-4xl">
              {scene.name}
            </div>
          </div>

          {/* Bottom-Right / Floating Action Pills (Previous & Next Room) */}
          <div className="pointer-events-none fixed bottom-7 right-6 z-20 flex flex-wrap items-center justify-end gap-2.5 sm:right-8">
            {scene.prevAction && (
              <button
                onClick={() =>
                  goToScene(scene.prevAction!.targetSceneId, scene.prevAction!.videoSrc)
                }
                className="pointer-events-auto frosted-pill flex items-center gap-2 rounded-full px-4 py-2.5 text-xs font-medium text-white/90 transition hover:bg-white/15"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                {scene.prevAction.label}
              </button>
            )}

            {scene.nextAction && (
              <button
                onClick={() =>
                  goToScene(scene.nextAction!.targetSceneId, scene.nextAction!.videoSrc)
                }
                className="pointer-events-auto flex items-center gap-2 rounded-full bg-white/95 px-5 py-2.5 text-xs font-semibold text-slate-950 shadow-xl transition hover:bg-white active:scale-[0.98]"
              >
                {scene.nextAction.label}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Bottom-Center: Minimal Room Indicator Dots + 360 hint */}
          <div className="pointer-events-none fixed inset-x-0 bottom-7 z-10 hidden flex-col items-center gap-2 md:flex">
            <div className="text-[10px] tracking-wider text-white/65">
              Drag to Rotate 360° • Scroll to Zoom
            </div>
            <div className="pointer-events-auto frosted-pill flex items-center gap-2 rounded-full px-3.5 py-2">
              {SCENE_ORDER.map((id) => {
                const active = id === currentSceneId;
                return (
                  <button
                    key={id}
                    onClick={() => goToScene(id)}
                    title={SCENES[id].name}
                    className={`h-2 rounded-full transition-all ${
                      active ? 'w-6 bg-white' : 'w-2 bg-white/40 hover:bg-white/75'
                    }`}
                  />
                );
              })}
            </div>
          </div>
        </>
      )}

      {inquiryOpen && (
        <InquiryModal
          selectedFloor={selectedFloor}
          onClose={() => setInquiryOpen(false)}
        />
      )}
    </div>
  );
}
