import {
  ComponentRef,
  ForwardRefExoticComponent,
  ReactNode,
  RefAttributes,
  useCallback,
} from 'react';

export type MediaPlayerSrc = {
  src: string;
  type: string;
};

export type PlayerTracks = Partial<
  Pick<HTMLTrackElement, 'default' | 'kind' | 'label' | 'src' | 'srclang'>
>;

export type MediaPlayerEventType =
  | 'onEnded'
  | 'onPause'
  | 'onPlay'
  | 'onStart'
  | 'onDurationChange'
  | 'onProgress';

export type MediaPlayerEvent<A = any, B = any> = {
  playerType: string;
  event: MediaPlayerEventType | string;
  data: A;
  player: B | null;
};

export type MediaTimeUpdate = {
  currentTime: number;
  duration: number;
};

export type MediaPlayerProps<B = any> = {
  // required
  src: string | MediaPlayerSrc[];
  tracks?: PlayerTracks[];
  // optional props
  className?: string;
  poster?: string;
  controls?: boolean;
  autoplay?: boolean;
  loop?: boolean;
  muted?: boolean;
  preload?: 'none' | 'metadata' | 'auto';
  width?: string | number;
  height?: string | number;
  crossorigin?: 'anonymous' | 'use-credentials';
  // optional functions
  onEvent?: (event: MediaPlayerEvent<any, B>) => void;
  bottomRow?: ReactNode;
  player?: PlayerType;
  custom?: Record<string, any>;
};

export type MediaPlayerWrapperProps<X, B = any> = MediaPlayerProps<X> & {
  customPlayer?: PlayerCompList[];
  volume?: number;
  playing?: boolean;
  onEnded?: (event: MediaPlayerEvent<null, B>) => void;
  onPause?: (event: MediaPlayerEvent<null, B>) => void;
  onPlay?: (event: MediaPlayerEvent<null, B>) => void;
  onStart?: (event: MediaPlayerEvent<null, B>) => void;
  onDurationChange?: (event: MediaPlayerEvent<MediaTimeUpdate, B>) => void;
  onProgress?: (event: MediaPlayerEvent<MediaTimeUpdate, B>) => void;
  casting?: boolean;
};

export type PlayerProps<X> = {
  playerProps: MediaPlayerProps<X>;
};
export type FilePlayerProps = PlayerProps<HTMLVideoElement>;

export enum PlayerType {
  FILE,
  FILE_AUDIO,
}
export function playerSelector(props: MediaPlayerProps<any>): PlayerType {
  if (props.player) {
    return props.player;
  }
  return PlayerType.FILE;
}
export type MediaPlayerPlaybackRates =
  | 1.0
  | 1.25
  | 1.5
  | 0.5
  | 2.0
  | -1.0
  | -0.5;

export type MediaPlayerFunction = {
  /**
   * Seeks to a specific time in the media.
   * @param to
   */
  seekTo(to: number): void;
  /**
   * Sets the volume of the media player. Range is typically from 0.0 (muted) to 1.0 (maximum volume).
   * @param volume
   */
  setVolume(volume: number): void;
  /**
   * Returns the underlying raw player instance, or null if not available.
   */
  getRawPlayer<Y>(): Y | null;
  /**
   * Starts or resumes media playback.
   */
  play(): void;
  /**
   * Pauses media playback.
   */
  pause(): void;
  /**
   * Returns the total duration of the media in seconds. If the duration is not available, it may return -1.
   */
  getDuration(): number;
  /**
   * Returns the current playback time in seconds. If the current time is not available, it may return -1.
   */
  getCurrentTime(): number;
  /**
   * Sets the playback rate of the media player. Common rates include 1.0 (normal speed), 0.5 (half speed), and 2.0 (double speed).
   * @param rate
   */
  setPlayBackRate(rate: MediaPlayerPlaybackRates): void;
};
export type MediaPlayerParentFunction = {
  seek(seconds: number): void;
} & MediaPlayerFunction;

export type MediaPlayerRefType = ComponentRef<
  ForwardRefExoticComponent<
    MediaPlayerProps<any> & RefAttributes<MediaPlayerParentFunction>
  >
>;

export type PlayerCompList = {
  canCast?: boolean;
  canPlay: (props: MediaPlayerProps<any>) => boolean;
  component: ForwardRefExoticComponent<
    PlayerProps<any> & RefAttributes<MediaPlayerFunction>
  >;
};

export function useEventHook<T>(type: string, player: T) {
  return useCallback(
    (event: MediaPlayerEventType, data?: any) => {
      return {
        playerType: type,
        data: data || null,
        event,
        player,
      } as MediaPlayerEvent;
    },
    [type, player],
  );
}
