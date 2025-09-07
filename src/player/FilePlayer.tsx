import React, {
  forwardRef,
  useCallback,
  useImperativeHandle,
  useRef,
} from 'react';
import {
  FilePlayerProps,
  MediaPlayerFunction,
  MediaPlayerPlaybackRates,
  useEventHook,
} from '../lib';

const FilePlayer = forwardRef<MediaPlayerFunction, FilePlayerProps>(
  (props, ref) => {
    const refX = useRef<HTMLVideoElement>(null);

    useImperativeHandle(ref, () => ({
      seekTo(to: number) {
        if (refX.current) {
          refX.current.currentTime = to;
        }
      },
      setVolume(volume: number) {
        if (refX.current) {
          refX.current.volume = volume;
        }
      },
      getRawPlayer<Y>(): Y | null {
        return refX.current as Y | null;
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
          return refX.current.duration;
        }
        return -1;
      },
      getCurrentTime() {
        if (refX.current) {
          return refX.current.currentTime;
        }
        return -1;
      },
      setPlayBackRate(rate: MediaPlayerPlaybackRates) {
        if (refX.current) {
          refX.current.playbackRate = rate;
        }
      },
    }));

    const { playerProps } = props;
    const {
      className,
      src,
      tracks,
      controls,
      poster,
      width,
      height,
      loop,
      autoplay,
      muted,
      crossorigin,
      preload,
      onEvent,
      bottomRow,
    } = playerProps;
    const isSimpleSrc = typeof src === 'string';

    const getEvent = useEventHook('video', refX.current);

    const calcLoaded = useCallback((el: HTMLVideoElement) => {
      const buffered =
        el.buffered.length > 0 ? el.buffered.end(el.buffered.length - 1) : 0;
      return buffered - el.currentTime;
    }, []);

    return (
      <>
        <video
          controls={controls}
          className={`glx-media-player ${className ?? ''}`}
          ref={refX}
          src={isSimpleSrc ? src : undefined}
          poster={poster}
          width={width}
          height={height}
          loop={loop}
          muted={muted}
          autoPlay={autoplay}
          crossOrigin={crossorigin}
          onProgress={(event) => {
            const target = event.target as HTMLVideoElement;
            const ev = getEvent('onProgress', {
              currentTime: target.currentTime,
              duration: target.duration,
              loaded: calcLoaded(target),
            });
            onEvent?.(ev);
          }}
          onTimeUpdate={(event) => {
            const target = event.target as HTMLVideoElement;
            const ev = getEvent('onProgress', {
              currentTime: target.currentTime,
              duration: target.duration,
              loaded: calcLoaded(target),
            });
            onEvent?.(ev);
          }}
          onDurationChange={(event) => {
            const target = event.target as HTMLVideoElement;
            const ev = getEvent('onDurationChange', {
              currentTime: target.currentTime,
              duration: target.duration,
              loaded: calcLoaded(target),
            });
            onEvent?.(ev);
          }}
          onLoadedMetadata={() => {
            const ev = getEvent('onStart');
            onEvent?.(ev);
          }}
          preload={preload}
          onEnded={() => {
            const ev = getEvent('onEnded');
            onEvent?.(ev);
          }}
          onPause={() => {
            const ev = getEvent('onPause');
            onEvent?.(ev);
          }}
          onPlay={() => {
            const ev = getEvent('onPlay');
            onEvent?.(ev);
          }}
        >
          {!isSimpleSrc
            ? src.map((s) => <source src={s.src} type={s.type} />)
            : null}
          {tracks?.map((track) => (
            <track
              default={track.default}
              kind={track.kind}
              src={track.src}
              srcLang={track.srclang}
              label={track.label}
            />
          ))}
        </video>
        {bottomRow}
      </>
    );
  },
);

export default FilePlayer;
