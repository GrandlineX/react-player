import { lazy } from 'react';
import { PlayerCompList, PlayerType } from '../lib';

const basePlayer: PlayerCompList[] = [
  {
    canCast: false,
    canPlay: ({ src }) => {
      if (typeof src !== 'string') return false;
      return /^(https?:\/\/)?(www\.)?twitch\.tv\//.test(src);
    },
    component: lazy(() => import('./TwitchPlayer')),
  },
  {
    canCast: false,
    canPlay: ({ src }) => {
      if (typeof src !== 'string') return false;
      return /^(https?:\/\/)?(www\.)?(youtube\.com|youtu\.be)\//.test(src);
    },
    component: lazy(() => import('./YouTubePlayer')),
  },
  {
    canCast: true,
    canPlay: ({ player }) => player === PlayerType.FILE_AUDIO,
    component: lazy(() => import('./FileAudioPlayer')),
  },
  {
    canCast: true,
    canPlay: () => true,
    component: lazy(() => import('./FilePlayer')),
  },
];

export default basePlayer;
