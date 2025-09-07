import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
} from 'react';
import {
  MediaPlayerFunction,
  MediaPlayerPlaybackRates,
  PlayerProps,
  useEventHook,
} from '../lib';

// Helper to extract YouTube video ID from src
function getYouTubeId(src: string | { src: string }): string | null {
  const url = typeof src === 'string' ? src : src.src;
  const match = url.match(
    /(?:youtube\.com\/(?:[^/]+\/\S+\/|(?:v|e(?:mbed)?|shorts)\/|\S*?[?&]v=)|youtu\.be\/)([a-zA-Z0-9_-]{11})/,
  );
  return match ? match[1] : null;
}

const YouTubePlayer = forwardRef<MediaPlayerFunction, PlayerProps<any>>(
  (props, ref) => {
    const playerRef = useRef<any>(null);
    const iframeRef = useRef<HTMLIFrameElement>(null);
    const { playerProps } = props;
    const {
      className,
      src,
      width,
      height,
      controls,
      autoplay,
      loop,
      onEvent,
      bottomRow,
    } = playerProps;
    const videoId = getYouTubeId(typeof src === 'string' ? src : src[0]);
    const getEvent = useEventHook('youtube', playerRef.current);
    // Load YouTube IFrame API
    useEffect(() => {
      if ((window as any).YT) return;
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      document.body.appendChild(tag);
    }, []);
    const calcLoaded = useCallback((playerInfo: any) => {
      const buffered = playerInfo.videoLoadedFraction * playerInfo.duration;
      return buffered - playerInfo.currentTime;
    }, []);
    // Create player when API is ready
    useEffect(() => {
      function onYouTubeIframeAPIReady() {
        if (!videoId || !iframeRef.current) return;
        playerRef.current = new (window as any).YT.Player(iframeRef.current, {
          videoId,
          events: {
            onReady: (e: any) => {
              if (autoplay) playerRef.current.playVideo();
              onEvent?.(getEvent('onStart'));
              if (e.target.playerInfo) {
                onEvent?.(
                  getEvent('onDurationChange', {
                    currentTime: e.target.playerInfo.currentTime,
                    duration: e.target.playerInfo.duration,
                    loaded: calcLoaded(e.target.playerInfo),
                  }),
                );
              }
            },
            onStateChange: (e: any) => {
              if (e.data === 0) onEvent?.(getEvent('onEnded'));
              if (e.data === 1) onEvent?.(getEvent('onPlay'));
              if (e.data === 2) onEvent?.(getEvent('onPause'));
            },
            onVideoProgress: (e: any) => {
              if (e.target.playerInfo) {
                onEvent?.(
                  getEvent('onProgress', {
                    currentTime: e.target.playerInfo.currentTime,
                    duration: e.target.playerInfo.duration,
                    loaded: calcLoaded(e.target.playerInfo),
                  }),
                );
              }
            },
          },
        });
      }
      if ((window as any).YT && (window as any).YT.Player) {
        onYouTubeIframeAPIReady();
      } else {
        (window as any).onYouTubeIframeAPIReady = onYouTubeIframeAPIReady;
      }
      // Cleanup
      return () => {
        if (playerRef.current) {
          playerRef.current.destroy();
          playerRef.current = null;
        }
      };
    }, [videoId]);
    // Imperative API
    useImperativeHandle(ref, () => ({
      seekTo(to: number) {
        playerRef.current?.seekTo(to, true);
      },
      setVolume(volume: number) {
        playerRef.current?.setVolume(volume * 100);
      },
      getRawPlayer<Y>(): Y | null {
        return playerRef.current as Y | null;
      },
      play() {
        playerRef.current?.playVideo();
      },
      pause() {
        playerRef.current?.pauseVideo();
      },
      getDuration() {
        return playerRef.current?.getDuration?.() ?? -1;
      },
      getCurrentTime() {
        return playerRef.current?.getCurrentTime?.() ?? -1;
      },
      setPlayBackRate(rate: MediaPlayerPlaybackRates) {
        playerRef.current?.setPlaybackRate?.(rate);
      },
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
          <iframe
            ref={iframeRef}
            width="100%"
            style={{
              height: 'calc(100% - 4px)',
            }}
            src={`https://www.youtube.com/embed/${videoId}?enablejsapi=1&controls=${controls ? 1 : 0}&loop=${loop ? 1 : 0}`}
            frameBorder="0"
            allow="autoplay; encrypted-media"
            allowFullScreen
            title="YouTube Player"
          />
        </div>
        {bottomRow}
      </>
    );
  },
);

export default YouTubePlayer;
