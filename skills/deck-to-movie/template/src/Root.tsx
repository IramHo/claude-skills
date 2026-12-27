import React from 'react';
import {Composition} from 'remotion';
import {MainComposition} from './Composition.tsx';
import {PLAN} from './data.ts';
import {FPS, totalFrames} from './timing.ts';

export const Root: React.FC = () => (
  <Composition id="MainComposition" component={MainComposition} durationInFrames={totalFrames(PLAN)} fps={FPS} width={1920} height={1080} />
);
