import { lazy } from 'react';
import { PlayerCompList } from '../lib';

const basePlayer: PlayerCompList[] = [
  {
    playerName: 'twitch',
    canPlay: ({ src }) => {
      if (typeof src !== 'string') return false;
      return /^(https?:\/\/)?(www\.)?twitch\.tv\//.test(src);
    },
    component: lazy(() => import('./TwitchPlayer')),
  },
  {
    playerName: 'youtube',
    canPlay: ({ src }) => {
      if (typeof src !== 'string') return false;
      return /^(https?:\/\/)?(www\.)?(youtube\.com|youtu\.be)\//.test(src);
    },
    component: lazy(() => import('./YouTubePlayer')),
  },
  {
    playerName: 'video',
    canPlay: () => true,
    component: lazy(() => import('./FilePlayer')),
  },
  {
    playerName: 'audio',
    canPlay: () => true,
    component: lazy(() => import('./FileAudioPlayer')),
  },
];

export default basePlayer;
