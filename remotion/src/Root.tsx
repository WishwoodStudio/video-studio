import React from 'react';
import {Composition} from 'remotion';
import {Paper} from './Paper';
import {SceneBalagan} from './scenes/Balagan';
import {MapScene} from './map/MapScene';

const meta = ({props}: {props: any}) => ({durationInFrames: Math.round((props.dur ?? 5) * 30)});

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Paper" component={Paper as any} durationInFrames={150} fps={30} width={1920} height={1080} defaultProps={{dur: 5, elements: []}} calculateMetadata={meta} />
    <Composition id="Map" component={MapScene as any} durationInFrames={150} fps={30} width={1920} height={1080} defaultProps={{dur: 5, cam: {lon: 100, lat: 60, span: 120}, elements: []}} calculateMetadata={meta} />
    <Composition id="Balagan" component={SceneBalagan as any} durationInFrames={210} fps={30} width={1920} height={1080} defaultProps={{dur: 7}} calculateMetadata={meta} />
  </>
);
