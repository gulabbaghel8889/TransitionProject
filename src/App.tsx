import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ChevronDown, ChevronUp } from 'lucide-react';
import {
  ALL_PRELOAD_IMAGES,
  ALL_PRELOAD_VIDEOS,
  getFloorDetails,
  SCENE_ORDER,
  SCENES,
  SceneId,
} from './data/samarTour';
import { InquiryModal } from './components/InquiryModal';

export default function App() {
  const [currentSceneId, setCurrentSceneId] = useState<SceneId>('exterior');
  const [selectedFloor, setSelectedFloor] = useState<number>(11);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [activeVideoSrc, setActiveVideoSrc] = useState<string | null>(null);
  const [pendingScene, setPendingScene] = useState<SceneId | null>(null);
  const [isFading, setIsFading] = useState(false);
  const [inquiryOpen, setInquiryOpen] = useState(false);
  const fadeTimerRef = useRef<number | null>(null);

  const scene = SCENES[currentSceneId];
  const floorDetails = getFloorDetails(selectedFloor);

  // Preload all 5 PNGs in background so scene switching is instant
  useEffect(() => {
    ALL_PRELOAD_IMAGES.forEach((src) => {
      const img = new Image();
      img.src = src;
    });
  }, []);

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
        }, 360);
      }
    },
    [currentSceneId, isTransitioning, finishTransition]
  );

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const nx = (e.clientX / window.innerWidth - 0.5) * 2;
    const ny = (e.clientY / window.innerHeight - 0.5) * 2;
    setParallax({ x: nx * -1.0, y: ny * -0.7 });
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      className="relative h-screen w-screen overflow-hidden bg-[#060911]"
    >
      {/* Hidden Preloaded Videos for Instant Zero-Flicker Playback */}
      <div className="hidden" aria-hidden="true">
        {ALL_PRELOAD_VIDEOS.map((src) => (
          <video key={src} src={src} preload="auto" muted playsInline />
        ))}
      </div>

      {/* Active Real Photograph */}
      <div
        className={`absolute inset-0 transition-all duration-500 ease-out ${
          isFading ? 'scale-105 opacity-0' : 'scale-[1.03] opacity-100'
        }`}
        style={{
          transform: `translate3d(${parallax.x}%, ${parallax.y}%, 0) scale(${
            isFading ? 1.07 : 1.035
          })`,
        }}
      >
        <img
          src={scene.imageSrc}
          alt={scene.name}
          className="h-full w-full object-cover"
          draggable={false}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/35" />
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

        <div className="flex w-40 justify-end">
          <button
            onClick={() => setInquiryOpen(true)}
            className="pointer-events-auto rounded-full bg-sky-500/90 px-4 py-2 text-xs font-medium text-white shadow-lg shadow-sky-500/25 backdrop-blur-md transition hover:bg-sky-400"
          >
            Request Inquiry
          </button>
        </div>
      </header>

      {/* ==================== EXTERIOR: CHOOSE YOUR FLOOR CARD ==================== */}
      {!isTransitioning && currentSceneId === 'exterior' && (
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
      )}

      {/* ==================== INTERIOR: CLEAN ROOM PILLS ==================== */}
      {!isTransitioning && currentSceneId !== 'exterior' && (
        <>
          <div className="pointer-events-none fixed bottom-7 left-6 z-20 sm:left-8">
            <div className="text-[10px] uppercase tracking-[0.26em] text-white/65">
              FLOOR {selectedFloor}
            </div>
            <div className="font-serif text-3xl text-white drop-shadow sm:text-4xl">
              {scene.name}
            </div>
          </div>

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

          <div className="pointer-events-none fixed inset-x-0 bottom-7 z-10 hidden justify-center md:flex">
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
