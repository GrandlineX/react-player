import React, {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
} from 'react';
import {
  MediaPlayerParentFunction,
  MediaPlayerPlaybackRates,
  MediaPlayerProps,
  MediaPlayerRefType,
  MediaPlayerWrapperProps,
} from './lib';
import basePlayer from './player';

const MediaPlayer = forwardRef<
  MediaPlayerParentFunction,
  MediaPlayerWrapperProps<any>
>((props, ref) => {
  const {
    customPlayer,
    volume,
    playing,
    onEvent,
    onPlay,
    onStart,
    onPause,
    onDurationChange,
    onProgress,
    onEnded,
    autoplay,
    muted,
    forcePlayer,
  } = props;
  const refX = useRef<MediaPlayerRefType>(null);
  useImperativeHandle(ref, () => ({
    seekTo(to: number) {
      if (refX.current) {
        refX.current.seekTo(to);
      }
    },
    setVolume(vol: number) {
      if (refX.current) {
        refX.current.setVolume(vol);
      }
    },
    seek(sec: number) {
      if (refX.current) {
        const current = refX.current.getCurrentTime();
        refX.current.seekTo(current + sec);
      }
    },
    getRawPlayer<Y>(): Y | null {
      return refX.current?.getRawPlayer() as Y | null;
    },
    play() {
      if (refX.current) {
        refX.current.play();
      }
    },
    pause() {
      if (refX.current) {
        refX.current.pause();
      }
    },
    getDuration() {
      if (refX.current) {
        refX.current.getDuration();
      }
      return -1;
    },
    getCurrentTime() {
      if (refX.current) {
        return refX.current.getCurrentTime();
      }
      return -1;
    },
    setPlayBackRate(rate: MediaPlayerPlaybackRates) {
      if (refX.current) {
        refX.current.setPlayBackRate(rate);
      }
    },
  }));

  useEffect(() => {
    if (playing) {
      refX.current?.play();
    } else {
      refX.current?.pause();
    }
  }, [refX, playing]);

  useEffect(() => {
    refX.current?.setVolume(volume ?? 1);
  }, [playing, volume]);

  const player = useMemo(() => {
    const all = [...(customPlayer ?? []), ...basePlayer];
    if (forcePlayer) {
      return all.find((p) => p.playerName === forcePlayer && p.canPlay(props));
    }
    return all.find((p) => p.canPlay(props));
  }, [customPlayer, forcePlayer, props]);

  const SelectedPlayer = player?.component;

  if (!SelectedPlayer) {
    return (
      <div>
        No Player Found for <pre>{JSON.stringify(props.src)}</pre>
      </div>
    );
  }

  return (
    <SelectedPlayer
      ref={refX}
      playerProps={
        {
          ...props,
          onEvent: (event) => {
            onEvent?.(event);
            switch (event.event) {
              case 'onPlay':
                onPlay?.(event);
                break;
              case 'onPause':
                onPause?.(event);
                break;
              case 'onStart':
                onStart?.(event);
                if (autoplay) {
                  refX.current?.play();
                  if (!muted) {
                    refX.current?.setVolume(volume ?? 1);
                  }
                }
                break;
              case 'onEnded':
                onEnded?.(event);
                break;
              case 'onProgress':
                onProgress?.(event);
                break;
              case 'onDurationChange':
                onDurationChange?.(event);
                break;
              default:
            }
          },
        } as MediaPlayerProps
      }
    />
  );
});

export default MediaPlayer;
