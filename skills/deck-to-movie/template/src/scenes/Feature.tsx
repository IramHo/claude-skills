import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {About, Header, PointCard, Shots} from '../components.tsx';
import {PAD} from '../data.ts';
import type {PlannedBeat} from '../timing.ts';

/** One screen or idea: text column on the reading side, screenshots beside it. */
export const Feature: React.FC<{p: PlannedBeat}> = ({p: {beat, reveals, frames}}) => {
  const zoom = interpolate(useCurrentFrame(), [0, frames], [1, 1.03]);
  const shots = beat.shots ?? [];
  const hasText = !!beat.about || !!beat.points?.length;
  return (
    <AbsoluteFill style={{padding: `56px ${PAD}px`}}>
      <Header beat={beat} />
      <div style={{position: 'absolute', top: 310, bottom: 50, left: PAD, right: PAD, display: 'flex', gap: 60, alignItems: 'center', justifyContent: 'center'}}>
        {hasText && (
          <div style={{width: shots.length ? 580 : 1200, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 20}}>
            <About text={beat.about} />
            {beat.points?.map((pt, i) => <PointCard key={i} point={pt} delay={reveals[i]} />)}
          </div>
        )}
        {shots.length > 0 && <div style={{flex: 1, minWidth: 0, transform: `scale(${zoom})`}}><Shots shots={shots} height={690} /></div>}
      </div>
    </AbsoluteFill>
  );
};
