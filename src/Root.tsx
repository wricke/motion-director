import React from 'react';
import { Composition } from 'remotion';
import { PromoComposition } from './PromoComposition';
import { StoryboardSpec } from './types';
import { getDimensionsForAspect } from './themes';
import defaultStoryboard from '../examples/purepaste-storyboard.json';

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="PromoVideo"
      component={PromoComposition}
      defaultProps={{
        storyboard: defaultStoryboard as StoryboardSpec,
      }}
      calculateMetadata={({ props }) => {
        const sb = props.storyboard;
        const fps = sb.fps || 60;
        const { width, height } = getDimensionsForAspect(sb.aspectRatio || '16:9');
        const totalFrames = sb.scenes.reduce(
          (sum, s) => sum + Math.max(30, s.durationInFrames),
          0
        );
        return {
          fps,
          width,
          height,
          durationInFrames: Math.max(60, totalFrames),
        };
      }}
    />
  );
};
