"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";

interface VideoPlayerProps {
  /** Video URL (Cloudinary MP4 or HLS .m3u8) */
  videoUrl?: string;
  /** Optional fallback URL if primary URL fails */
  fallbackVideoUrl?: string;
  /** Poster image URL */
  poster?: string;
  /** Optional dedicated vertical/mobile video URL for portrait viewports (used in background variant) */
  mobileVideoUrl?: string;
  /** Optional fallback URL for mobile video */
  mobileFallbackVideoUrl?: string;
  /** Optional poster image URL for mobile video */
  mobilePoster?: string;
  /** Natural video width in pixels (used to frame portrait/landscape without cropping) */
  width?: number;
  /** Natural video height in pixels (used to frame portrait/landscape without cropping) */
  height?: number;
  /** Accessible title for the video player */
  title?: string;
  /** Message displayed when videoUrl is empty */
  emptyMessage?: string;
  /** "player" shows bottom-left Pause/Mute controls; "background" is full-bleed silent hero loop */
  variant?: "player" | "background";
  /** Optional CSS maxHeight expression for player mode */
  maxHeight?: string;
  /** Optional override classes for container */
  className?: string;
}

/**
 * Reliable, instant-start, zero-crop video player:
 * - Preserves the exact native aspect ratio of every video (portrait 9:16 or widescreen 16:9/2:1)
 *   and always renders with `object-contain` in player mode so no edges, faces, or titles are cropped
 * - In background mode, automatically selects `mobileVideoUrl` on portrait screens and `videoUrl`
 *   on landscape screens so only the matching video downloads and fills the full viewport cleanly
 * - Uses native HTML5 byte-range streaming (`206 Partial Content`) for Cloudinary MP4 videos
 * - Also supports HLS (`.m3u8`) via native Safari or `hls.js`
 */
export function VideoPlayer({
  videoUrl = "",
  fallbackVideoUrl = "",
  poster = "",
  mobileVideoUrl = "",
  mobileFallbackVideoUrl = "",
  mobilePoster = "",
  width,
  height,
  title = "Video player",
  emptyMessage = "Video coming soon",
  variant = "player",
  maxHeight,
  className = "",
}: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const userToggledMuteRef = useRef(false);
  const muteButtonRef = useRef<HTMLButtonElement>(null);
  const hasMobileVariant =
    variant === "background" && Boolean(mobileVideoUrl.trim());
  const [isPortraitViewport, setIsPortraitViewport] = useState<boolean | null>(
    hasMobileVariant ? null : false
  );
  const [activeSrc, setActiveSrc] = useState(
    hasMobileVariant ? "" : videoUrl.trim()
  );
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(variant === "background");
  const [dims, setDims] = useState<{ w: number; h: number } | null>(
    width && height ? { w: width, h: height } : null
  );

  const useMobile = hasMobileVariant && isPortraitViewport === true;
  const activePoster = useMobile ? mobilePoster || poster : poster;
  const trimmedFallback = (
    useMobile ? mobileFallbackVideoUrl || fallbackVideoUrl : fallbackVideoUrl
  ).trim();
  const trimmedUrl = activeSrc;
  const isHls = trimmedUrl.toLowerCase().includes(".m3u8");

  useEffect(() => {
    if (!hasMobileVariant) {
      setIsPortraitViewport(false);
      return;
    }
    const mq = window.matchMedia("(orientation: portrait)");
    const update = () => setIsPortraitViewport(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, [hasMobileVariant]);

  useEffect(() => {
    if (hasMobileVariant) {
      if (isPortraitViewport === null) return;
      setActiveSrc(
        isPortraitViewport ? mobileVideoUrl.trim() : videoUrl.trim()
      );
    } else {
      setActiveSrc(videoUrl.trim());
    }
    setDims(width && height ? { w: width, h: height } : null);
  }, [hasMobileVariant, isPortraitViewport, mobileVideoUrl, videoUrl, width, height]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !trimmedUrl) return;

    let hlsInstance: { destroy: () => void } | null = null;
    let cancelled = false;
    let removeUnlockListener: (() => void) | null = null;

    const attachAutoUnmuteOnGesture = () => {
      if (removeUnlockListener || userToggledMuteRef.current) return;
      const unlock = (event: Event) => {
        if (
          muteButtonRef.current &&
          event.target instanceof Node &&
          muteButtonRef.current.contains(event.target)
        ) {
          return;
        }
        if (!cancelled && !userToggledMuteRef.current && videoRef.current) {
          videoRef.current.muted = false;
          setIsMuted(false);
        }
        cleanup();
      };
      const cleanup = () => {
        document.removeEventListener("pointerdown", unlock, true);
        document.removeEventListener("keydown", unlock, true);
        removeUnlockListener = null;
      };
      document.addEventListener("pointerdown", unlock, true);
      document.addEventListener("keydown", unlock, true);
      removeUnlockListener = cleanup;
    };

    const startPlayback = () => {
      if (variant === "background") {
        video.muted = true;
        video
          .play()
          .then(() => {
            if (!cancelled) setIsPlaying(true);
          })
          .catch(() => {
            if (!cancelled) setIsPlaying(false);
          });
        return;
      }

      // Player mode: play unmuted by default; only fall back to muted if browser
      // blocks unmuted autoplay on a cold page load without prior user gesture.
      const desiredMuted = userToggledMuteRef.current ? video.muted : false;
      video.muted = desiredMuted;
      video
        .play()
        .then(() => {
          if (!cancelled) {
            setIsPlaying(true);
            setIsMuted(desiredMuted);
          }
        })
        .catch(() => {
          if (cancelled) return;
          video.muted = true;
          setIsMuted(true);
          video
            .play()
            .then(() => {
              if (!cancelled) {
                setIsPlaying(true);
                attachAutoUnmuteOnGesture();
              }
            })
            .catch(() => {
              if (!cancelled) setIsPlaying(false);
            });
        });
    };

    if (isHls) {
      if (video.canPlayType("application/vnd.apple.mpegurl")) {
        video.src = trimmedUrl;
        startPlayback();
      } else {
        import("hls.js").then(({ default: Hls }) => {
          if (cancelled) return;
          if (Hls.isSupported()) {
            const hls = new Hls({
              enableWorker: true,
              startLevel: 0,
              capLevelToPlayerSize: true,
              maxBufferLength: 20,
              maxMaxBufferLength: 45,
            });
            hlsInstance = hls;
            hls.loadSource(trimmedUrl);
            hls.attachMedia(video);
            hls.on(Hls.Events.MANIFEST_PARSED, startPlayback);
            hls.on(Hls.Events.ERROR, (_e, data) => {
              if (data.fatal && trimmedFallback && trimmedUrl !== trimmedFallback) {
                hls.destroy();
                setActiveSrc(trimmedFallback);
              }
            });
          } else if (trimmedFallback) {
            setActiveSrc(trimmedFallback);
          }
        });
      }
    } else {
      // Standard MP4 byte-range streaming
      video.load();
      startPlayback();
    }

    return () => {
      cancelled = true;
      if (removeUnlockListener) {
        removeUnlockListener();
      }
      if (hlsInstance) {
        hlsInstance.destroy();
      }
    };
  }, [trimmedUrl, trimmedFallback, isHls, variant]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = variant === "background" ? true : isMuted;
  }, [isMuted, variant]);

  const handleVideoError = () => {
    if (trimmedFallback && trimmedUrl !== trimmedFallback) {
      setActiveSrc(trimmedFallback);
    }
  };

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;

    if (video.paused) {
      video
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    } else {
      video.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;

    userToggledMuteRef.current = true;
    const nextMuted = !video.muted;
    video.muted = nextMuted;
    setIsMuted(nextMuted);
  };

  if (variant === "background") {
    const hasAnyBackgroundUrl = Boolean(videoUrl.trim() || mobileVideoUrl.trim());
    if (!hasAnyBackgroundUrl) {
      return (
        <div
          className="absolute inset-0 z-[1]"
          style={{
            background:
              "radial-gradient(ellipse at 50% 45%, #1d1f2b 0%, #0d0e14 55%, #030305 100%)",
          }}
        />
      );
    }

    return (
      <div className="absolute inset-0 z-[1] overflow-hidden bg-black">
        {/* Instant orientation-matched poster before video stream starts */}
        {!trimmedUrl && (
          <>
            {mobilePoster ? (
              <Image
                src={mobilePoster}
                alt=""
                fill
                unoptimized
                aria-hidden="true"
                className="object-cover landscape:hidden"
              />
            ) : null}
            {poster ? (
              <Image
                src={poster}
                alt=""
                fill
                unoptimized
                aria-hidden="true"
                className={`object-cover ${
                  mobilePoster ? "hidden landscape:block" : ""
                }`}
              />
            ) : null}
          </>
        )}
        {trimmedUrl ? (
          <video
            key={trimmedUrl}
            ref={videoRef}
            src={isHls ? undefined : trimmedUrl}
            aria-label={title}
            poster={activePoster || undefined}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            onError={handleVideoError}
            className="w-full h-full object-cover"
          />
        ) : null}
      </div>
    );
  }

  const handleLoadedMetadata = () => {
    const video = videoRef.current;
    if (video && video.videoWidth > 0 && video.videoHeight > 0) {
      setDims({ w: video.videoWidth, h: video.videoHeight });
    }
  };

  const isPortrait = dims ? dims.h > dims.w : false;
  const aspectRatioValue = dims ? `${dims.w} / ${dims.h}` : "16 / 9";
  const maxHeightExpr = maxHeight || "min(68dvh, calc(100dvh - 235px))";
  const playerContainerStyle = trimmedUrl
    ? isPortrait && dims
      ? {
          aspectRatio: aspectRatioValue,
          maxHeight: maxHeightExpr,
          maxWidth: `min(100%, calc(${maxHeightExpr} * ${dims.w} / ${dims.h}))`,
        }
      : {
          aspectRatio: aspectRatioValue,
          maxHeight: maxHeightExpr,
        }
    : undefined;

  return (
    <div
      style={playerContainerStyle}
      className={`relative mx-auto w-full overflow-hidden bg-black border border-white/10 ${
        !trimmedUrl ? "h-[40vh] sm:h-[55vh] lg:h-[65vh] xl:h-[70vh]" : ""
      } ${className}`}
    >
      {!trimmedUrl ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center bg-gradient-to-b from-[#13151e] via-[#0b0c12] to-[#060609]">
          <div className="w-12 h-12 rounded-full border border-white/25 flex items-center justify-center mb-4">
            <svg
              viewBox="0 0 24 24"
              className="w-5 h-5 fill-white/60 ml-0.5"
              aria-hidden="true"
            >
              <polygon points="6,4 20,12 6,20" />
            </svg>
          </div>
          <p className="font-[family-name:var(--font-nixie)] uppercase text-white/80 text-[15px] sm:text-[18px] tracking-[0.14em]">
            {emptyMessage}
          </p>
        </div>
      ) : (
        <>
          <video
            ref={videoRef}
            src={isHls ? undefined : trimmedUrl}
            aria-label={title}
            poster={poster || undefined}
            autoPlay
            muted={isMuted}
            loop
            playsInline
            preload="auto"
            onLoadedMetadata={handleLoadedMetadata}
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            onError={handleVideoError}
            className="relative z-[4] w-full h-full object-contain bg-black"
          />

          {/* Reference custom bottom-left pause and mute buttons */}
          <div className="absolute bottom-[12px] left-[12px] sm:bottom-[20px] sm:left-[20px] z-[6] flex items-center gap-[10px] p-[8px] rounded-[5px]">
            <button
              type="button"
              onClick={togglePlay}
              aria-label={isPlaying ? "Pause video" : "Play video"}
              className="inline-flex items-center justify-center w-7 h-7 text-white hover:text-[#e7161c] transition-colors duration-200 cursor-pointer focus:outline-none focus-visible:ring-1 focus-visible:ring-[#e7161c] rounded"
            >
              {isPlaying ? (
                <svg
                  viewBox="0 0 24 24"
                  className="w-[20px] h-[20px] fill-current"
                  aria-hidden="true"
                >
                  <rect x="6" y="4" width="4" height="16" rx="0.5" />
                  <rect x="14" y="4" width="4" height="16" rx="0.5" />
                </svg>
              ) : (
                <svg
                  viewBox="0 0 24 24"
                  className="w-[20px] h-[20px] fill-current"
                  aria-hidden="true"
                >
                  <polygon points="6,4 20,12 6,20" />
                </svg>
              )}
            </button>

            <button
              ref={muteButtonRef}
              type="button"
              onClick={toggleMute}
              aria-label={isMuted ? "Unmute video" : "Mute video"}
              className="inline-flex items-center justify-center w-7 h-7 text-white hover:text-[#e7161c] transition-colors duration-200 cursor-pointer focus:outline-none focus-visible:ring-1 focus-visible:ring-[#e7161c] rounded"
            >
              {isMuted ? (
                <svg
                  viewBox="0 0 24 24"
                  className="w-[21px] h-[21px] stroke-current fill-none"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                  <line x1="22" y1="9" x2="16" y2="15" />
                  <line x1="16" y1="9" x2="22" y2="15" />
                </svg>
              ) : (
                <svg
                  viewBox="0 0 24 24"
                  className="w-[21px] h-[21px] stroke-current fill-none"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                  <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                  <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
                </svg>
              )}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
