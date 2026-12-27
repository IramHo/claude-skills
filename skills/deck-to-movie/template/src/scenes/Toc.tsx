import React from 'react';
import {AbsoluteFill} from 'remotion';
import {FadeUp, KineticTitle, NewBadge} from '../components.tsx';
import {C, PAD, SB} from '../data.ts';
import type {PlannedBeat} from '../timing.ts';

/** Contents: one card per section, listing its scenes. */
export const Toc: React.FC<{p: PlannedBeat}> = ({p: {beat, reveals}}) => (
  <AbsoluteFill style={{padding: `64px ${PAD}px`, gap: 30}}>
    <KineticTitle text={beat.title} size={92} />
    {beat.subtitle && <FadeUp delay={18} style={{fontSize: 36, textAlign: 'center'}}>{beat.subtitle}</FadeUp>}
    <div style={{display: 'flex', gap: 26, marginTop: 24, justifyContent: 'center'}}>
      {SB.sections.map((name, i) => (
        <FadeUp key={i} delay={reveals[i]} style={{flex: 1, maxWidth: 560, minHeight: 560, background: C.card, borderRadius: 28, padding: '34px 30px',
          boxShadow: '0 16px 40px rgba(11,15,31,0.08)', display: 'flex', flexDirection: 'column', gap: 18}}>
          <div style={{fontSize: 30, fontWeight: 800, color: C.accentDark}}>{SB.labels.section} {i + 1}</div>
          <div style={{fontSize: 38, fontWeight: 800, lineHeight: 1.2}}>{name}</div>
          <div style={{height: 4, width: 70, background: C.accent, borderRadius: 2}} />
          {SB.beats.filter((b) => b.section === i).map((b, k) => (
            <div key={k} style={{fontSize: 30, lineHeight: 1.3}}>{b.title} {b.isNew && <NewBadge size={18} />}</div>
          ))}
        </FadeUp>
      ))}
    </div>
  </AbsoluteFill>
);
