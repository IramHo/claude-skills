import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';
import {About, FadeUp, Header} from '../components.tsx';
import {C, PAD, SB} from '../data.ts';
import type {PlannedBeat} from '../timing.ts';
import type {Stat} from '../types.ts';

const Counter: React.FC<{stat: Stat; delay: number}> = ({stat, delay}) => {
  const decimals = String(stat.value).split('.')[1]?.length ?? 0;
  const v = interpolate(useCurrentFrame() - delay, [0, 60], [0, stat.value], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic),
  });
  const n = v.toLocaleString(SB.lang, {minimumFractionDigits: decimals, maximumFractionDigits: decimals});
  return (
    <FadeUp delay={delay} style={{flex: 1, maxWidth: 560, background: C.card, borderRadius: 28, padding: '60px 30px', textAlign: 'center', boxShadow: '0 16px 40px rgba(11,15,31,0.08)'}}>
      <div style={{fontSize: 110, fontWeight: 800, color: C.accentDark}}>{stat.prefix}{n}{stat.suffix}</div>
      <div style={{fontSize: 36}}>{stat.label}</div>
    </FadeUp>
  );
};

export const Stats: React.FC<{p: PlannedBeat}> = ({p: {beat, reveals}}) => (
  <AbsoluteFill style={{padding: `56px ${PAD}px`}}>
    <Header beat={beat} />
    <div style={{position: 'absolute', top: 310, bottom: 60, left: PAD, right: PAD, display: 'flex', flexDirection: 'column', gap: 50, justifyContent: 'center'}}>
      <div style={{textAlign: 'center'}}><About text={beat.about} /></div>
      <div style={{display: 'flex', gap: 30, justifyContent: 'center'}}>
        {beat.stats?.map((s, i) => <Counter key={i} stat={s} delay={reveals[i]} />)}
      </div>
    </div>
  </AbsoluteFill>
);
