import React, { useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './dev.scss';
import { MediaPlayerRefType, MediaTimeUpdate } from './lib';
import { MediaPlayer } from './index';

const root = createRoot(document.getElementById('root')!);

const srcList: string[] = [];

const App = () => {
  const [pos, setPos] = useState<number>(0);
  const ref = useRef<MediaPlayerRefType>(null);
  const [progress, setProgress] = useState<MediaTimeUpdate>();
  const [started, setStarted] = useState<boolean>(false);
  const [controls, setControls] = useState<boolean>(false);
  const [autoPlay, setAutoplay] = useState<boolean>(false);
  const [playing, setPlaying] = useState<boolean>(false);
  const [playerType, setPlayerType] = useState<string>('');
  const [volume, setVolume] = useState<number>(0.8);
  if (srcList.length === 0) {
    return <div>No media sources available.</div>;
  }
  return (
    <div className="wrapper">
      <MediaPlayer
        ref={ref}
        src={srcList[pos]}
        width="100%"
        height="100%"
        volume={volume}
        onDurationChange={({ data }) => {
          setProgress(data);
        }}
        onProgress={({ data }) => {
          setProgress(data);
        }}
        onStart={(ev) => {
          setStarted(true);
          setPlayerType(ev.playerType);
        }}
        onEnded={() => setStarted(false)}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        controls={controls}
        autoplay={autoPlay}
        onEvent={(event) => {
          console.log(event);
        }}
      />
      <div className="info">
        <select value={pos}>
          {srcList.map((src, index) => (
            <option value={index} onClick={() => setPos(index)}>
              {src}
            </option>
          ))}
        </select>
        <div
          style={{
            width: '100%',
            position: 'relative',
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            gap: '12px',
          }}
        >
          <div
            className="console-process-bar"
            style={{
              width: `${((progress?.currentTime || 0) / (progress?.duration || 1)) * 100}%`,
              position: 'absolute',
              left: 0,
              bottom: '-10px',
              height: '10px',
              backgroundColor: 'dodgerblue',
            }}
          />
        </div>

        <div
          style={{
            width: '100%',
            position: 'relative',
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            gap: '12px',
          }}
        >
          Progress: {progress?.currentTime || '0'} / {progress?.duration || '0'}{' '}
          ({progress?.loaded || '??'})
        </div>

        <div
          style={{
            width: '100%',
            position: 'relative',
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            gap: '12px',
          }}
        >
          <button
            type="button"
            onClick={() => {
              if (ref.current) {
                console.log(ref.current.getCurrentTime());
                ref.current.seek(-10);
              }
            }}
          >
            Skip -10
          </button>
          <button
            type="button"
            onClick={() => {
              if (ref.current) {
                console.log(ref.current.getCurrentTime());
                ref.current.seek(10);
              }
            }}
          >
            Skip +10
          </button>
          <button
            type="button"
            onClick={() => {
              ref.current?.play();
            }}
          >
            Play
          </button>
          <button
            type="button"
            onClick={() => {
              ref.current?.pause();
            }}
          >
            Pause
          </button>

          <select
            defaultValue={1.0}
            onChange={(e) => {
              ref.current?.setPlayBackRate(e.target.value as any);
            }}
          >
            <option value={0.5}>0.5x</option>
            <option value={1.0}>1x</option>
            <option value={1.25}>1.25x</option>
            <option value={1.5}>1.5x</option>
            <option value={2.0}>2x</option>
          </select>
          <div>
            Controls
            <input
              type="checkbox"
              checked={controls}
              onClick={() => setControls(!controls)}
            />
          </div>
          <div>
            Autoplay
            <input
              type="checkbox"
              checked={autoPlay}
              onClick={() => setAutoplay(!autoPlay)}
            />
          </div>
        </div>
        <div
          style={{
            width: '100%',
            position: 'relative',
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            gap: '12px',
          }}
        >
          <div>Started: {started ? 'true' : 'false'}</div>
          <div>Playing: {playing ? 'true' : 'false'}</div>
          <div>Type: {playerType}</div>
        </div>
        <div
          style={{
            width: '100%',
            position: 'relative',
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            gap: '12px',
          }}
        >
          <input
            type="range"
            value={volume}
            min={0}
            max={1}
            step={0.1}
            onChange={(e) => {
              setVolume(Number(e.target.value));
            }}
          />
        </div>
      </div>
    </div>
  );
};

root.render(
  <div className="root root-dark">
    {/** ***************************************************** */}
    <App />
  </div>,
);
