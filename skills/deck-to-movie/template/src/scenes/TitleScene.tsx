import React from 'react';
import {AbsoluteFill} from 'remotion';
import {FadeUp, KineticTitle, PointCard, Shots} from '../components.tsx';
import {PAD} from '../data.ts';
import type {PlannedBeat} from '../timing.ts';

/** Opening and closing scene. */
export const TitleScene: React.FC<{p: PlannedBeat}> = ({p: {beat, reveals}}) => (
  <AbsoluteFill style={{padding: PAD, justifyContent: 'center', alignItems: 'center', gap: 40}}>
    <KineticTitle text={beat.title} size={120} />
    {beat.subtitle && <FadeUp delay={24} style={{fontSize: 42, textAlign: 'center', maxWidth: 1300, lineHeight: 1.4}}>{beat.subtitle}</FadeUp>}
    {beat.points && (
      <div style={{display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 1300}}>
        {beat.points.map((pt, i) => <PointCard key={i} point={pt} delay={reveals[i]} />)}
      </div>
    )}
    {beat.shots && <Shots shots={beat.shots} height={320} />}
  </AbsoluteFill>
);
