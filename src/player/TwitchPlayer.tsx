import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import { MediaPlayerFunction, PlayerProps, useEventHook } from '../lib';

// Helper to extract Twitch video/clip ID from src
function getTwitchInfo(src: string | { src: string }) {
  const url = typeof src === 'string' ? src : src.src;
  // Video: https://www.twitch.tv/videos/123456789
  const videoMatch = url.match(/twitch\.tv\/videos\/(\d+)/);
  if (videoMatch) return { type: 'video', id: videoMatch[1] };
  // Clip: https://clips.twitch.tv/ClipSlug or https://www.twitch.tv/username/clip/ClipSlug
  const clipMatch = url.match(/clips\.twitch\.tv\/([a-zA-Z0-9_-]+)/);
  if (clipMatch) return { type: 'clip', id: clipMatch[1] };
  const clipAltMatch = url.match(/twitch\.tv\/.+\/clip\/([a-zA-Z0-9_-]+)/);
  if (clipAltMatch) return { type: 'clip', id: clipAltMatch[1] };
  return null;
}

const TwitchPlayer = forwardRef<MediaPlayerFunction, PlayerProps<any>>(
  (props, ref) => {
    const [playling, setPlaying] = useState(false);
    const embedRef = useRef<HTMLDivElement>(null);
    const [init, setInit] = useState<boolean>(false);
    const [player, setPlayer] = useState<any>(null);
    const { playerProps } = props;
    const { className, src, width, height, controls, onEvent, bottomRow } =
      playerProps;
    const twitchInfo = getTwitchInfo(typeof src === 'string' ? src : '');

    const getEvent = useEventHook('twitch', player);

    const calcLoaded = useCallback((pl: any) => {
      return (
        pl?.getPlayer?.().getPlayerState?.().stats?.videoStats?.bufferSize || -1
      );
    }, []);
    // Load Twitch embed script
    useEffect(() => {
      if ((window as any).Twitch && (window as any).Twitch.Embed) return;
      if (!document.getElementById('twitch-embed-script')) {
        const script = document.createElement('script');
        script.id = 'twitch-embed-script';
        script.src = 'https://embed.twitch.tv/embed/v1.js';
        document.body.appendChild(script);
      }
    }, []);

    useEffect(() => {
      if (playling && player) {
        const ev = getEvent('onDurationChange', {
          currentTime: player.getPlayer?.()?.getCurrentTime?.() ?? 0,
          duration: player.getPlayer?.()?.getDuration?.() ?? 0,
        });
        onEvent?.(ev);
        const interval = setInterval(() => {
          const up = getEvent('onProgress', {
            currentTime: player.getPlayer?.()?.getCurrentTime?.() ?? 0,
            duration: player.getPlayer?.()?.getDuration?.() ?? 0,
            loaded: calcLoaded(player),
          });
          onEvent?.(up);
        }, 1000);
        return () => {
          clearInterval(interval);
        };
      }
      return () => {};
    }, [player, playling]);

    useEffect(() => {
      if (init && !player) {
        const options: any = {
          width: width || '100%',
          height: height || 360,
          autoplay: false,
          parent: [window.location.hostname],
        };
        if (twitchInfo!.type === 'video') {
          options.video = twitchInfo!.id;
        } else {
          options.clip = twitchInfo!.id;
        }

        options.controls = controls === true;

        const pl = new (window as any).Twitch.Embed(
          embedRef.current!.id,
          options,
        );
        pl.addEventListener('play', () => {
          setPlaying(true);
          onEvent?.(getEvent('onPlay'));
        });
        pl.addEventListener('pause', () => {
          setPlaying(false);
          onEvent?.(getEvent('onPause'));
        });
        pl.addEventListener('ended', () => {
          setPlaying(false);
          onEvent?.(getEvent('onEnded'));
        });
        pl.addEventListener('ready', () => {
          onEvent?.(
            getEvent('onDurationChange', {
              currentTime: pl.getPlayer?.()?.getCurrentTime?.() ?? 0,
              duration: pl.getPlayer?.()?.getDuration?.() ?? 0,
              loaded: calcLoaded(pl),
            }),
          );
          onEvent?.(getEvent('onStart'));
        });
        pl.addEventListener('seek', (e: any) => {
          onEvent?.(
            getEvent('onProgress', {
              currentTime: e.position,
              duration: pl.getPlayer?.()?.getDuration?.() ?? 0,
              loaded: calcLoaded(pl),
            }),
          );
        });
        pl.addEventListener('playing', () => {
          setPlaying(true);
          onEvent?.(getEvent('onPlay'));
        });
        console.log(pl);
        pl.addEventListener('timeupdate', () => {
          console.log('timeupdate');
        });
        setPlayer(pl);
        return () => {
          if (pl) {
            /*
            pl.removeEventListener?.('play', onPlay);
            pl.removeEventListener?.('pause', onPause);
            pl.removeEventListener?.('ended', onEnded);
            pl.removeEventListener?.('ready', onStart);
            pl.removeEventListener?.('playing', onPlay);
            pl.removeEventListener?.('timeupdate', onProgress); */
          }
        };
      }
      return () => {};
    }, [player, init, getEvent]);

    // Create Twitch embed
    useEffect(() => {
      if (!twitchInfo || !embedRef.current) return;
      if (!(window as any).Twitch || !(window as any).Twitch.Embed) {
        document
          .getElementById('twitch-embed-script')
          ?.addEventListener('load', () => {
            setInit(true);
          });
      } else {
        setInit(true);
      }
    }, [twitchInfo, embedRef]);

    // Imperative API
    useImperativeHandle(ref, () => ({
      seekTo(to: number) {
        player?.getPlayer?.()?.seek?.(to);
      },
      setVolume(vol: number) {
        player?.getPlayer?.()?.setMuted?.(false);
        player?.getPlayer?.()?.setVolume?.(vol);
      },
      getRawPlayer<Y>(): Y | null {
        return player?.getPlayer?.() as Y | null;
      },
      play() {
        player?.getPlayer?.()?.play?.();
      },
      pause() {
        player?.getPlayer?.()?.pause?.();
      },
      getDuration() {
        return player?.getPlayer?.()?.getDuration?.() ?? -1;
      },
      getCurrentTime() {
        return player?.getPlayer?.()?.getCurrentTime?.() ?? -1;
      },
      setPlayBackRate() {},
    }));

    return (
      <>
        <div
          className={`glx-media-player ${className ?? ''}`}
          style={{
            width: width || '100%',
            height: height || '100%',
          }}
        >
          {twitchInfo ? (
            <div
              ref={embedRef}
              id={`twitch-embed-${twitchInfo.type}-${twitchInfo.id}`}
              style={{ width: width || '100%', height: height || 360 }}
            />
          ) : (
            <div>Invalid Twitch URL</div>
          )}
        </div>
        {bottomRow}
      </>
    );
  },
);

export default TwitchPlayer;
