import React from 'react';
import {Img, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, PAD, SB} from './data.ts';
import type {Beat, Point, Shot} from './types.ts';

export const useSpring = (delay: number, config = {damping: 14, stiffness: 120}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({fps, frame: frame - delay, config});
};

export const FadeUp: React.FC<{delay: number; children: React.ReactNode; style?: React.CSSProperties}> = ({delay, children, style}) => {
  const s = useSpring(delay);
  return <div style={{opacity: s, transform: `translateY(${(1 - s) * 30}px)`, ...style}}>{children}</div>;
};

const Word: React.FC<{text: string; delay: number}> = ({text, delay}) => {
  const s = useSpring(delay);
  return <span style={{display: 'inline-block', marginInline: '0.12em', opacity: s, transform: `translateY(${(1 - s) * 0.6}em)`}}>{text}</span>;
};

/** Title that springs in word by word. */
export const KineticTitle: React.FC<{text: string; size?: number}> = ({text, size = 84}) => (
  <div style={{fontWeight: 800, fontSize: size, color: C.accentDark, lineHeight: 1.1, textAlign: 'center'}}>
    {text.split(' ').map((w, i) => <Word key={i} text={w} delay={i * 4} />)}
  </div>
);

export const NewBadge: React.FC<{size?: number}> = ({size = 30}) => (
  <span style={{fontWeight: 800, fontSize: size, color: C.card, background: C.highlight, borderRadius: size * 1.4,
    padding: `${size * 0.2}px ${size * 0.8}px`, whiteSpace: 'nowrap'}}>{SB.labels.new}</span>
);

/** Title, badge and subtitle, with the chapter tag and icon in the corner. */
export const Header: React.FC<{beat: Beat}> = ({beat}) => (
  <>
    <div style={{position: 'absolute', top: 40, insetInlineEnd: PAD, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12}}>
      {beat.section !== undefined && (
        <FadeUp delay={4} style={{fontSize: 26, fontWeight: 700, color: C.accentDark, background: C.card, borderRadius: 30, padding: '8px 22px'}}>
          {SB.labels.section} {beat.section + 1} · {SB.sections[beat.section]}
        </FadeUp>
      )}
      {beat.icon && <FadeUp delay={10}><Img src={staticFile(`assets/${beat.icon}`)} style={{width: 80, height: 80, objectFit: 'contain'}} /></FadeUp>}
    </div>
    <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, paddingInline: 360}}>
      <KineticTitle text={beat.title} />
      {beat.isNew && <FadeUp delay={20}><NewBadge /></FadeUp>}
      {beat.subtitle && <FadeUp delay={18} style={{fontSize: 36, textAlign: 'center'}}>{beat.subtitle}</FadeUp>}
    </div>
  </>
);

/** The short "in this part" paragraph. */
export const About: React.FC<{text?: string}> = ({text}) => text ? (
  <FadeUp delay={26}>
    <div style={{fontSize: 26, fontWeight: 800, color: C.accentDark, marginBottom: 8}}>{SB.labels.about}</div>
    <div style={{fontSize: 33, lineHeight: 1.4}}>{text}</div>
  </FadeUp>
) : null;

export const PointCard: React.FC<{point: Point; delay: number}> = ({point, delay}) => {
  const s = useSpring(delay);
  const from = SB.dir === 'rtl' ? 120 : -120;
  return (
    <div style={{opacity: s, transform: `translateX(${(1 - s) * from}px)`, background: C.card, borderRadius: 20, padding: '20px 28px',
      boxShadow: '0 10px 30px rgba(11,15,31,0.08)', borderInlineStart: `10px solid ${point.strong ? C.highlight : C.accent}`,
      fontSize: 30, lineHeight: 1.3, fontWeight: point.strong ? 800 : 500}}>{point.text}</div>
  );
};

/** Screenshots side by side, each rising into place, never cropped or stretched. */
export const Shots: React.FC<{shots: Shot[]; height: number}> = ({shots, height}) => (
  <div style={{display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 36, width: '100%'}}>
    {shots.map((s, i) => (
      <FadeUp key={i} delay={16 + i * 9} style={{flex: '0 1 auto', minWidth: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14}}>
        {s.caption && <div style={{fontSize: 28, fontWeight: 800, textAlign: 'center'}}>{s.caption}</div>}
        <Img src={staticFile(`assets/${s.file}`)} style={{maxHeight: s.caption ? height - 50 : height, maxWidth: '100%', objectFit: 'contain',
          borderRadius: 24, boxShadow: '0 24px 60px rgba(11,15,31,0.18)'}} />
      </FadeUp>
    ))}
  </div>
);
