import React from 'react';
import {AbsoluteFill} from 'remotion';
import {About, FadeUp, Header} from '../components.tsx';
import {C, PAD} from '../data.ts';
import type {PlannedBeat} from '../timing.ts';

/** Numbered steps, side by side in reading order. */
export const Steps: React.FC<{p: PlannedBeat}> = ({p: {beat, reveals}}) => (
  <AbsoluteFill style={{padding: `56px ${PAD}px`}}>
    <Header beat={beat} />
    <div style={{position: 'absolute', top: 310, bottom: 60, left: PAD, right: PAD, display: 'flex', flexDirection: 'column', gap: 50, justifyContent: 'center'}}>
      <div style={{textAlign: 'center'}}><About text={beat.about} /></div>
      <div style={{display: 'flex', gap: 30}}>
        {beat.points?.map((pt, i) => (
          <FadeUp key={i} delay={reveals[i]} style={{flex: 1, background: C.card, borderRadius: 28, padding: 40, minHeight: 300, boxShadow: '0 16px 40px rgba(11,15,31,0.08)'}}>
            <div style={{fontSize: 72, fontWeight: 800, color: pt.strong ? C.highlight : C.accent}}>{i + 1}</div>
            <div style={{fontSize: 36, lineHeight: 1.35, fontWeight: pt.strong ? 800 : 500}}>{pt.text}</div>
          </FadeUp>
        ))}
      </div>
    </div>
  </AbsoluteFill>
);
