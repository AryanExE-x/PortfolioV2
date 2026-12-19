import { useCallback, useEffect, useRef, useState } from 'react';

interface AmbientSoundToggleProps {
  /** Direct MP3/OGG URL (e.g. uploaded later to Supabase Storage). Takes priority over YouTube. */
  audioUrl?: string;
  /** YouTube video ID for soft ambient audio playback fallback. */
  youtubeId?: string;
  /** Soft volume level from 0 to 100 (default 6). */
  volume?: number;
  onNotify?: (message: string) => void;
}

interface YTPlayer {
  playVideo: () => void;
  pauseVideo: () => void;
  seekTo: (seconds: number, allowSeekAhead?: boolean) => void;
  setVolume: (v: number) => void;
  mute: () => void;
  unMute: () => void;
  destroy: () => void;
}

interface YTGlobal {
  Player: new (
    el: HTMLElement | string,
    opts: {
      height: string | number;
      width: string | number;
      videoId: string;
      playerVars?: Record<string, string | number>;
      events?: {
        onReady?: (e: { target: YTPlayer }) => void;
        onStateChange?: (e: { data: number }) => void;
      };
    }
  ) => YTPlayer;
}

declare global {
  interface Window {
    YT?: YTGlobal;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let ytApiPromise: Promise<YTGlobal> | null = null;

function loadYouTubeIframeApi(): Promise<YTGlobal> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('No window'));
  }
  if (window.YT?.Player) {
    return Promise.resolve(window.YT);
  }
  if (ytApiPromise) return ytApiPromise;

  ytApiPromise = new Promise<YTGlobal>((resolve) => {
    const existing = document.querySelector('script[src="https://www.youtube.com/iframe_api"]');
    const prevCallback = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      prevCallback?.();
      if (window.YT) resolve(window.YT);
    };
    if (!existing) {
      const script = document.createElement('script');
      script.src = 'https://www.youtube.com/iframe_api';
      script.async = true;
      document.head.appendChild(script);
    }
  });
  return ytApiPromise;
}

const BAR_HEIGHTS_OFF = [4, 7, 5, 8, 4];

/**
 * Single minimal 5-bar monochrome audio spectrum button.
 * Enabled by default (looping softly at 6% volume); gracefully resumes on the
 * first user interaction if the browser blocks unmuted autoplay.
 * Toggling off explicitly PAUSES playback (preserving position) rather than muting.
 */
export function AmbientSoundToggle({
  audioUrl,
  youtubeId,
  volume = 6,
  onNotify,
}: AmbientSoundToggleProps) {
  const [playing, setPlaying] = useState(true);
  const [loading, setLoading] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const ytContainerRef = useRef<HTMLDivElement | null>(null);
  const ytPlayerRef = useRef<YTPlayer | null>(null);
  const desiredPlayingRef = useRef(true);
  const isActuallyPlayingRef = useRef(false);
  const isMutedFallbackRef = useRef(false);
  const ytReadyRef = useRef(false);
  const initStartedRef = useRef(false);
  const mountedRef = useRef(true);
  const volumeRef = useRef(volume);
  volumeRef.current = volume;

  const unlockCleanupRef = useRef<(() => void) | null>(null);

  const clearUnlockListeners = useCallback(() => {
    if (unlockCleanupRef.current) {
      unlockCleanupRef.current();
      unlockCleanupRef.current = null;
    }
  }, []);

  const resumePlayback = useCallback(() => {
    if (!desiredPlayingRef.current || !mountedRef.current) return;
    if (audioUrl && audioRef.current) {
      audioRef.current.volume = Math.max(0, Math.min(1, volumeRef.current / 100));
      audioRef.current
        .play()
        .then(() => {
          isActuallyPlayingRef.current = true;
          clearUnlockListeners();
        })
        .catch(() => {
          // Wait for next user gesture if still blocked
        });
      return;
    }
    if (ytPlayerRef.current && ytReadyRef.current) {
      try {
        isMutedFallbackRef.current = false;
        ytPlayerRef.current.unMute();
        ytPlayerRef.current.setVolume(volumeRef.current);
        ytPlayerRef.current.playVideo();
        clearUnlockListeners();
      } catch {
        // ignore if player isn't ready yet
      }
    }
  }, [audioUrl, clearUnlockListeners]);

  const attachAutoplayUnlock = useCallback(() => {
    if (unlockCleanupRef.current || !desiredPlayingRef.current) return;
    const onGesture = (e: Event) => {
      // Do not re-trigger playback if the user's gesture clicked the sound toggle itself
      const target = e.target as HTMLElement | null;
      if (target?.closest('[data-ambient-toggle="true"]')) return;
      if (!desiredPlayingRef.current) {
        clearUnlockListeners();
        return;
      }
      resumePlayback();
    };
    const events: Array<keyof WindowEventMap> = ['pointerdown', 'click', 'touchend', 'keydown'];
    events.forEach((evt) => window.addEventListener(evt, onGesture, { passive: true }));
    unlockCleanupRef.current = () => {
      events.forEach((evt) => window.removeEventListener(evt, onGesture));
    };
  }, [clearUnlockListeners, resumePlayback]);

  const ensurePlayer = useCallback(async () => {
    if (initStartedRef.current) return;
    initStartedRef.current = true;

    // 1. Direct HTML5 audio file (loops natively)
    if (audioUrl) {
      const el = new Audio(audioUrl);
      el.loop = true;
      el.preload = 'auto';
      el.volume = Math.max(0, Math.min(1, volumeRef.current / 100));
      el.addEventListener('playing', () => {
        isActuallyPlayingRef.current = true;
        clearUnlockListeners();
      });
      el.addEventListener('pause', () => {
        isActuallyPlayingRef.current = false;
      });
      audioRef.current = el;

      if (desiredPlayingRef.current) {
        try {
          await el.play();
          isActuallyPlayingRef.current = true;
        } catch {
          // Browser blocked autoplay before user gesture — unlock silently on first gesture
          attachAutoplayUnlock();
        }
      }
      return;
    }

    // 2. YouTube ambient stream fallback (seamless loop, true pause/resume)
    if (!youtubeId) return;

    setLoading(true);
    try {
      const YT = await loadYouTubeIframeApi();
      if (!mountedRef.current || !ytContainerRef.current) return;

      ytPlayerRef.current = new YT.Player(ytContainerRef.current, {
        height: 1,
        width: 1,
        videoId: youtubeId,
        playerVars: {
          autoplay: desiredPlayingRef.current ? 1 : 0,
          controls: 0,
          disablekb: 1,
          fs: 0,
          iv_load_policy: 3,
          loop: 1,
          modestbranding: 1,
          playlist: youtubeId,
          playsinline: 1,
          rel: 0,
        },
        events: {
          onReady: (e) => {
            ytReadyRef.current = true;
            if (!mountedRef.current) return;
            setLoading(false);
            e.target.setVolume(volumeRef.current);
            if (desiredPlayingRef.current) {
              // Try unmuted autoplay first; if browser blocks it, keep the stream
              // buffered silently so the first click/tap/key unmutes instantaneously.
              e.target.unMute();
              e.target.playVideo();
              window.setTimeout(() => {
                if (desiredPlayingRef.current && !isActuallyPlayingRef.current) {
                  try {
                    isMutedFallbackRef.current = true;
                    e.target.mute();
                    e.target.playVideo();
                  } catch {
                    isMutedFallbackRef.current = false;
                  }
                  attachAutoplayUnlock();
                }
              }, 500);
            } else {
              e.target.pauseVideo();
            }
          },
          onStateChange: (e) => {
            // 1 = PLAYING, 2 = PAUSED, 0 = ENDED
            if (e.data === 1) {
              if (!desiredPlayingRef.current) {
                // Respect user toggling off while player was starting
                try {
                  ytPlayerRef.current?.pauseVideo();
                } catch {
                  // ignore
                }
                return;
              }
              if (!isMutedFallbackRef.current) {
                isActuallyPlayingRef.current = true;
                clearUnlockListeners();
              }
            } else if (e.data === 2) {
              isActuallyPlayingRef.current = false;
            } else if (e.data === 0) {
              isActuallyPlayingRef.current = false;
              if (desiredPlayingRef.current) {
                try {
                  ytPlayerRef.current?.seekTo(0, true);
                  ytPlayerRef.current?.playVideo();
                } catch {
                  // ignore
                }
              }
            }
          },
        },
      });
    } catch {
      if (mountedRef.current) {
        setLoading(false);
        setPlaying(false);
        desiredPlayingRef.current = false;
      }
    }
  }, [audioUrl, youtubeId, attachAutoplayUnlock, clearUnlockListeners]);

  // Start ambient audio by default when the portfolio opens
  useEffect(() => {
    mountedRef.current = true;
    void ensurePlayer();

    return () => {
      mountedRef.current = false;
      initStartedRef.current = false;
      ytReadyRef.current = false;
      isActuallyPlayingRef.current = false;
      isMutedFallbackRef.current = false;
      clearUnlockListeners();
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      if (ytPlayerRef.current) {
        try {
          ytPlayerRef.current.destroy();
        } catch {
          // ignore cleanup errors
        }
        ytPlayerRef.current = null;
      }
    };
  }, [ensurePlayer, clearUnlockListeners]);

  const handleToggle = () => {
    const next = !playing;
    desiredPlayingRef.current = next;
    setPlaying(next);

    if (!next) {
      // Explicit PAUSE (never mute) so playback resumes from the exact position later
      clearUnlockListeners();
      isMutedFallbackRef.current = false;
      if (audioRef.current) {
        audioRef.current.pause();
      }
      if (ytPlayerRef.current && ytReadyRef.current) {
        try {
          ytPlayerRef.current.pauseVideo();
        } catch {
          // ignore
        }
      }
      isActuallyPlayingRef.current = false;
      onNotify?.('Ambient sound paused');
      return;
    }

    // Resume playback (or initialize if somehow not yet started)
    if (audioUrl) {
      if (audioRef.current) {
        audioRef.current.volume = Math.max(0, Math.min(1, volumeRef.current / 100));
        audioRef.current
          .play()
          .then(() => {
            isActuallyPlayingRef.current = true;
          })
          .catch(() => {
            attachAutoplayUnlock();
          });
      } else {
        initStartedRef.current = false;
        void ensurePlayer();
      }
      onNotify?.('Ambient sound playing');
      return;
    }

    if (ytPlayerRef.current && ytReadyRef.current) {
      try {
        clearUnlockListeners();
        isMutedFallbackRef.current = false;
        ytPlayerRef.current.unMute();
        ytPlayerRef.current.setVolume(volumeRef.current);
        ytPlayerRef.current.playVideo();
      } catch {
        // ignore
      }
      onNotify?.('Ambient sound playing');
    } else {
      void ensurePlayer();
      onNotify?.('Ambient sound playing');
    }
  };

  return (
    <>
      <button
        type="button"
        data-ambient-toggle="true"
        onClick={handleToggle}
        aria-pressed={playing}
        aria-label={playing ? 'Pause ambient sound' : 'Play ambient sound'}
        title={playing ? 'Ambient sound on (click to pause)' : 'Ambient sound paused (click to play)'}
        className="inline-flex items-center justify-center h-9 px-2.5 rounded-lg border transition-[border-color,background-color] duration-150 cursor-pointer shrink-0 hover:border-[var(--border-strong)]"
        style={{
          backgroundColor: playing ? 'var(--accent-soft)' : 'var(--bg-surface)',
          borderColor: playing ? 'var(--border-strong)' : 'var(--border-hairline)',
          color: 'var(--text-primary)',
        }}
      >
        <span
          className="inline-flex items-end gap-[2px] h-[14px] w-[18px] justify-center"
          aria-hidden="true"
        >
          {BAR_HEIGHTS_OFF.map((restingHeight, i) => (
            <span
              key={i}
              className={`w-[2px] rounded-full transition-opacity duration-200 ${
                playing ? 'spectrum-bar-active' : ''
              }`}
              style={{
                backgroundColor: 'var(--text-primary)',
                height: playing ? '13px' : `${restingHeight}px`,
                opacity: playing ? (loading ? 0.65 : 0.92) : 0.48,
                animationDelay: `${i * 0.14}s`,
                animationDuration: `${0.72 + (i % 3) * 0.18}s`,
                transformOrigin: 'bottom center',
              }}
            />
          ))}
        </span>
      </button>

      {/* Offscreen zero-footprint host for YouTube ambient audio player */}
      <div
        className="pointer-events-none fixed w-px h-px -left-[9999px] -top-[9999px] opacity-0 overflow-hidden"
        aria-hidden="true"
      >
        <div ref={ytContainerRef} />
      </div>
    </>
  );
}
