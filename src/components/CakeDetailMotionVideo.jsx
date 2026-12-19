import { useEffect, useRef, useState } from 'react';

export const CAKE_VIDEO_DURATION_MS = 8000;

export const CakeDetailMotionVideo = ({
  imageSrc,
  videoUrl,
  alt,
  className = '',
}) => {
  const videoRef = useRef(null);
  const [elapsedMs, setElapsedMs] = useState(0);

  useEffect(() => {
    if (!videoUrl || !videoRef.current) return;
    const vid = videoRef.current;
    vid.muted = true;
    vid.loop = true;
    vid.playsInline = true;
    vid.play().catch(() => {});
  }, [videoUrl]);

  useEffect(() => {
    if (videoUrl) return;
    let rafId;
    const start = performance.now();

    const tick = (now) => {
      const mod = (now - start) % CAKE_VIDEO_DURATION_MS;
      setElapsedMs(mod);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [videoUrl]);

  if (videoUrl) {
    return (
      <div
        className={`relative overflow-hidden bg-dalia-dark ${className}`}
        role="region"
        aria-label={`Vídeo silencioso de ${alt}`}
      >
        <video
          ref={videoRef}
          src={videoUrl}
          muted
          autoPlay
          loop
          playsInline
          preload="metadata"
          className="w-full h-full object-cover"
        />
        <span className="absolute bottom-2.5 left-2.5 text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-black/60 text-white backdrop-blur-xs">
          Loop · 8s · Sin audio
        </span>
      </div>
    );
  }

  const t = elapsedMs / CAKE_VIDEO_DURATION_MS;
  const wave = 0.5 - 0.5 * Math.cos(t * Math.PI * 2);
  const scale = 1.04 + wave * 0.1;
  const translateX = (wave - 0.5) * 3.5;
  const translateY = (0.5 - wave) * 2.5;
  const brightness = 0.96 + Math.sin(t * Math.PI * 2) * 0.05;

  return (
    <div
      className={`relative overflow-hidden bg-dalia-dark select-none ${className}`}
      role="region"
      aria-label={`Vídeo silencioso en loop de ${alt}`}
    >
      <img
        src={imageSrc}
        alt={alt}
        draggable={false}
        style={{
          transform: `translate3d(${translateX}%, ${translateY}%, 0) scale(${scale})`,
          filter: `brightness(${brightness}) contrast(1.03)`,
        }}
        className="w-full h-full object-cover will-change-transform"
      />

      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at center, transparent 58%, rgba(28, 10, 18, 0.32) 100%)',
        }}
      />

      <div className="pointer-events-none absolute inset-x-0 bottom-0 p-2.5 bg-gradient-to-t from-black/65 to-transparent space-y-1.5">
        <div className="flex items-center justify-between text-[10px] font-semibold text-white/95">
          <span>Vídeo · Sin audio · Loop 8s</span>
          <span>{(elapsedMs / 1000).toFixed(1)}s / 8.0s</span>
        </div>
        <div className="w-full h-1 bg-white/25 rounded-full overflow-hidden">
          <div
            className="h-full bg-dalia-blush transition-none"
            style={{ width: `${(t * 100).toFixed(2)}%` }}
          />
        </div>
      </div>
    </div>
  );
};