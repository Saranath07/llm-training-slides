import React from 'react';
import JudgeSlides from './JudgeSlides.jsx';
import PolicySlides from './PolicySlides.jsx';
import PpoSlides, { BatchReuse, ReuseAlgorithm } from './PpoSlides.jsx';

const chapters = [
  [22, JudgeSlides], [23, JudgeSlides], [24, JudgeSlides],
  [25, PolicySlides], [26, PolicySlides],
  [30, PpoSlides], [31, BatchReuse], [32, ReuseAlgorithm],
];
const objectiveBuilds = ['', '-maximize', '-reveal', '-expectation', '-drift-question', '-kl', '-constraint', '-drift-example', '-drift-example-a', '-drift-example-b'];
const builds = chapters.flatMap(([slide, Component]) => [
  ...(slide === 23 ? ['', '-acceptable', '-other', '-reveal', '-finish', '-prompt', '-reply-a', '-reply-b'] : slide === 24 ? ['', '-network', '-score-a', '-save-a', '-focus-b', '-score-b', '-save-b', '-reveal', '-preference-values', '-target', '-loss', '-loss-values', '-backprop', '-finish', '-score-response'] : slide === 25 ? ['-question', '', '-prompt', '-reply', '-reveal', '-score', '-finish'] : slide === 26 ? objectiveBuilds : slide === 30 ? ['', '-batch-objective', '-projection', '-sample', '-gradient', '-trial', '-project', '-accepted'] : slide === 31 ? ['', '-question', '-reuse', '-repeat', '-target', '-cricket', '-saved-rows', '-likelihood', '-row-weights', '-mismatch', '-ratio'] : slide === 32 ? ['', '-ratio', '-score', '-update', '-repeat', '-refresh', '-projection-detail', '-without-projection', '-ppo-reveal', '-sft-penalty', '-prefixes', '-return', '-clipped', '-name'] : ['', '-reveal', '-finish']).map((suffix,stage) => ({hash:'#slide-' + slide + suffix,slide,stage,Component})),
]).concat({hash:'#slide-33', slide:33, stage:0, Component:ClosingSummary});

function ClosingSummary() {
  return <section className="story-card closing-summary"><div>
    <h1>From next token to better answers</h1>
    <ul>
      <li><strong>Pretraining.</strong> The next token in the text supplies the training target.</li>
      <li><strong>Supervised fine-tuning.</strong> Example answers teach the model how to respond to instructions.</li>
      <li><strong>Reward modelling.</strong> Human comparisons teach a judge to score replies.</li>
      <li><strong>PPO.</strong> The writer reuses a scored batch. Clipping limits extra credit for changing a sampled token’s probability in the direction its advantage favors.</li>
    </ul>
  </div></section>;
}

export const finaleHashes = builds.map(build => build.hash);
export default function TrainingFinale({index}) {
  const { Component, slide, stage } = builds[index];
  const comparisonRects = React.useRef(null);
  return <Component key={slide ?? 'break'} slide={slide} stage={stage} comparisonRects={comparisonRects}/>;
}
