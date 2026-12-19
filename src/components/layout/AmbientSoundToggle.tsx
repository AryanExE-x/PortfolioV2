import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Volume2, X } from 'lucide-react';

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
  getPlayerState?: () => number;
  getIframe?: () => HTMLIFrameElement;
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
 * Enabled by default (looping softly at 6% volume); shows a subtle "Tap for sound"
 * prompt and resumes on the first user interaction if the browser blocks unmuted autoplay.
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
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const [promptDismissed, setPromptDismissed] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const ytContainerRef = useRef<HTMLDivElement | null>(null);
  const ytPlayerRef = useRef<YTPlayer | null>(null);
  const desiredPlayingRef = useRef(true);
  const isActuallyPlayingRef = useRef(false);
  const isMutedFallbackRef = useRef(false);
  const ytReadyRef = useRef(false);
  const initStartedRef = useRef(false);
  const mountedRef = useRef(true);
  const blockedCheckTimerRef = useRef<number | null>(null);
  const volumeRef = useRef(volume);
  volumeRef.current = volume;

  const unlockCleanupRef = useRef<(() => void) | null>(null);

  const clearUnlockListeners = useCallback(() => {
    if (unlockCleanupRef.current) {
      unlockCleanupRef.current();
      unlockCleanupRef.current = null;
    }
  }, []);

  const clearBlockedCheckTimer = useCallback(() => {
    if (blockedCheckTimerRef.current !== null) {
      window.clearTimeout(blockedCheckTimerRef.current);
      blockedCheckTimerRef.current = null;
    }
  }, []);

  const resumePlayback = useCallback(() => {
    if (!desiredPlayingRef.current || !mountedRef.current) return;
    if (audioUrl && audioRef.current) {
      audioRef.current.muted = false;
      audioRef.current.volume = Math.max(0, Math.min(1, volumeRef.current / 100));
      audioRef.current
        .play()
        .then(() => {
          isActuallyPlayingRef.current = true;
          setAutoplayBlocked(false);
          clearUnlockListeners();
        })
        .catch(() => {
          // Wait for next user gesture if the browser still blocks unmuted autoplay
        });
      return;
    }
    if (ytPlayerRef.current && ytReadyRef.current) {
      try {
        isMutedFallbackRef.current = false;
        ytPlayerRef.current.unMute();
        ytPlayerRef.current.setVolume(volumeRef.current);
        ytPlayerRef.current.playVideo();
        setAutoplayBlocked(false);
        clearBlockedCheckTimer();
        clearUnlockListeners();
      } catch {
        // ignore if player isn't ready yet
      }
    }
  }, [audioUrl, clearBlockedCheckTimer, clearUnlockListeners]);

  const attachAutoplayUnlock = useCallback(() => {
    if (unlockCleanupRef.current || !desiredPlayingRef.current) return;
    const onGesture = (e: Event) => {
      // Do not re-trigger playback if the user's gesture clicked the sound toggle or prompt dismiss button
      const target = e.target as HTMLElement | null;
      if (
        target?.closest('[data-ambient-toggle="true"]') ||
        target?.closest('[data-sound-prompt-dismiss="true"]')
      ) {
        return;
      }
      if (!desiredPlayingRef.current) {
        clearUnlockListeners();
        return;
      }
      resumePlayback();
    };
    const events: Array<keyof WindowEventMap> = ['pointerdown', 'click', 'touchend', 'keydown'];
    events.forEach((evt) => window.addEventListener(evt, onGesture, { passive: true, capture: true }));
    unlockCleanupRef.current = () => {
      events.forEach((evt) => window.removeEventListener(evt, onGesture, { capture: true }));
    };
  }, [clearUnlockListeners, resumePlayback]);

  const ensurePlayer = useCallback(async () => {
    if (initStartedRef.current) return;
    initStartedRef.current = true;

    // 1. Direct HTML5 audio file (loops natively, starts immediately on load)
    if (audioUrl) {
      const el = new Audio(audioUrl);
      el.autoplay = true;
      el.loop = true;
      el.preload = 'auto';
      el.muted = false;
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
          // Browser blocked unmuted autoplay before gesture — show prompt & unlock on first interaction
          setAutoplayBlocked(true);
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

      const player = new YT.Player(ytContainerRef.current, {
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
          mute: 0,
          origin: window.location.origin,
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
            if (!desiredPlayingRef.current) {
              e.target.pauseVideo();
              return;
            }
            // Try unmuted autoplay first; if blocked, pre-buffer silently and show "Tap for sound"
            e.target.unMute();
            e.target.playVideo();
            clearBlockedCheckTimer();
            blockedCheckTimerRef.current = window.setTimeout(() => {
              blockedCheckTimerRef.current = null;
              if (!mountedRef.current || !desiredPlayingRef.current || isActuallyPlayingRef.current) {
                return;
              }
              const state = e.target.getPlayerState?.();
              if (state !== 1 && state !== 3) {
                try {
                  isMutedFallbackRef.current = true;
                  e.target.mute();
                  e.target.playVideo();
                } catch {
                  isMutedFallbackRef.current = false;
                }
              }
              setAutoplayBlocked(true);
              attachAutoplayUnlock();
            }, 900);
          },
          onStateChange: (e) => {
            // 1 = PLAYING, 2 = PAUSED, 0 = ENDED, 5 = CUED
            if (e.data === 1) {
              if (!desiredPlayingRef.current) {
                try {
                  ytPlayerRef.current?.pauseVideo();
                } catch {
                  // ignore
                }
                return;
              }
              if (!isMutedFallbackRef.current) {
                isActuallyPlayingRef.current = true;
                setAutoplayBlocked(false);
                clearBlockedCheckTimer();
                clearUnlockListeners();
              }
            } else if (e.data === 2) {
              isActuallyPlayingRef.current = false;
            } else if (e.data === 5 && desiredPlayingRef.current && !isMutedFallbackRef.current) {
              try {
                ytPlayerRef.current?.unMute();
                ytPlayerRef.current?.setVolume(volumeRef.current);
                ytPlayerRef.current?.playVideo();
              } catch {
                // ignore
              }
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
      ytPlayerRef.current = player;
      const iframe = player.getIframe?.();
      if (iframe) {
        iframe.setAttribute('allow', 'autoplay; encrypted-media; picture-in-picture');
        iframe.setAttribute('tabindex', '-1');
      }
    } catch {
      if (mountedRef.current) {
        setLoading(false);
        setPlaying(false);
        desiredPlayingRef.current = false;
      }
    }
  }, [audioUrl, youtubeId, attachAutoplayUnlock, clearBlockedCheckTimer, clearUnlockListeners]);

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
      clearBlockedCheckTimer();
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
  }, [ensurePlayer, clearBlockedCheckTimer, clearUnlockListeners]);

  const handleToggle = () => {
    const next = !playing;
    desiredPlayingRef.current = next;
    setPlaying(next);

    if (!next) {
      // Explicit PAUSE (never mute) so playback resumes from the exact position later
      clearBlockedCheckTimer();
      clearUnlockListeners();
      setAutoplayBlocked(false);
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
        audioRef.current.muted = false;
        audioRef.current.volume = Math.max(0, Math.min(1, volumeRef.current / 100));
        audioRef.current
          .play()
          .then(() => {
            isActuallyPlayingRef.current = true;
            setAutoplayBlocked(false);
          })
          .catch(() => {
            setAutoplayBlocked(true);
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
        clearBlockedCheckTimer();
        clearUnlockListeners();
        setAutoplayBlocked(false);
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

      {/* Zero-footprint viewport-resident host for YouTube ambient audio player */}
      <div
        className="pointer-events-none fixed bottom-0 right-0 w-px h-px opacity-0 overflow-hidden"
        aria-hidden="true"
      >
        <div ref={ytContainerRef} />
      </div>

      {/* Subtle floating sound prompt shown when browser blocks unmuted autoplay */}
      {typeof document !== 'undefined' &&
        autoplayBlocked &&
        !promptDismissed &&
        playing &&
        createPortal(
          <div
            role="status"
            aria-live="polite"
            className="no-print animate-popover-in fixed bottom-5 left-1/2 -translate-x-1/2 sm:left-auto sm:translate-x-0 sm:right-5 z-[120] inline-flex items-center rounded-full border backdrop-blur-md shadow-lg"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              borderColor: 'var(--border-strong)',
              color: 'var(--text-primary)',
            }}
          >
            <button
              type="button"
              onClick={() => {
                setPromptDismissed(true);
                resumePlayback();
              }}
              className="inline-flex items-center gap-2 h-9 pl-3.5 pr-2.5 text-[12.5px] font-medium cursor-pointer whitespace-nowrap transition-opacity hover:opacity-80"
            >
              <Volume2 className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--text-secondary)' }} />
              <span>Tap for sound</span>
            </button>
            <button
              type="button"
              data-sound-prompt-dismiss="true"
              onClick={(e) => {
                e.stopPropagation();
                setPromptDismissed(true);
              }}
              aria-label="Dismiss sound prompt"
              className="inline-flex items-center justify-center w-7 h-9 pr-2 cursor-pointer transition-colors hover:text-[var(--text-primary)]"
              style={{ color: 'var(--text-muted)' }}
            >
              <X className="w-3 h-3" />
            </button>
          </div>,
          document.body
        )}
    </>
  );
}
