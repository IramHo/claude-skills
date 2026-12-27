import React from 'react';
import {TransitionSeries, linearTiming} from '@remotion/transitions';
import {fade} from '@remotion/transitions/fade';
import {slide} from '@remotion/transitions/slide';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, PLAN, SB} from './data.ts';
import {Feature} from './scenes/Feature.tsx';
import {Stats} from './scenes/Stats.tsx';
import {Steps} from './scenes/Steps.tsx';
import {TitleScene} from './scenes/TitleScene.tsx';
import {Toc} from './scenes/Toc.tsx';
import {TRANSITION, type PlannedBeat} from './timing.ts';

const SCENES = {title: TitleScene, toc: Toc, feature: Feature, steps: Steps, stats: Stats};

const Backdrop: React.FC = () => {
  const f = useCurrentFrame();
  const blob = (color: string, x: number, y: number): React.CSSProperties => ({
    position: 'absolute', left: x, top: y, width: 900, height: 900, borderRadius: '50%', background: color, opacity: 0.12, filter: 'blur(120px)',
  });
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <div style={blob(C.accent, -200 + 80 * Math.sin(f / 240), -300)} />
      <div style={blob(C.highlight, 1300, 500 + 80 * Math.cos(f / 280))} />
    </AbsoluteFill>
  );
};

const Progress: React.FC = () => {
  const f = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  return (
    <AbsoluteFill style={{direction: SB.dir, justifyContent: 'flex-end'}}>
      <div style={{height: 8, width: `${(100 * f) / durationInFrames}%`, background: C.accent}} />
    </AbsoluteFill>
  );
};

const Scene: React.FC<{p: PlannedBeat}> = ({p}) => {
  const Kind = SCENES[p.beat.kind];
  return (
    <AbsoluteFill style={{fontFamily: C.font, color: C.ink, direction: SB.dir}}>
      <Kind p={p} />
      {p.lines.map((l, i) => l.file && (
        <Sequence key={i} from={l.from} layout="none"><Audio src={staticFile(`vo/${l.file}`)} /></Sequence>
      ))}
    </AbsoluteFill>
  );
};

export const MainComposition: React.FC = () => (
  <AbsoluteFill>
    <Backdrop />
    <TransitionSeries>
      {PLAN.flatMap((p, i) => {
        const scene = <TransitionSeries.Sequence key={`s${i}`} durationInFrames={p.frames}><Scene p={p} /></TransitionSeries.Sequence>;
        if (i === 0) return [scene];
        const timing = linearTiming({durationInFrames: TRANSITION});
        const from = SB.dir === 'rtl' ? 'from-left' : 'from-right';
        const transition = i % 2
          ? <TransitionSeries.Transition key={`t${i}`} presentation={slide({direction: from})} timing={timing} />
          : <TransitionSeries.Transition key={`t${i}`} presentation={fade()} timing={timing} />;
        return [transition, scene];
      })}
    </TransitionSeries>
    <Progress />
  </AbsoluteFill>
);
