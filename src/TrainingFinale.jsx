import React from 'react';
import JudgeSlides from './JudgeSlides.jsx';
import PolicySlides from './PolicySlides.jsx';
import PpoSlides, { BatchReuse, ReuseAlgorithm } from './PpoSlides.jsx';
import { StoryConclusion } from './StoryTime.jsx';

function QuestionsSlide() {
  return (
    <section className="title-slide" aria-labelledby="questions-title">
      <h1 id="questions-title">Questions?</h1>
      <p className="presenter">Saranath P<br />DA25S014</p>
    </section>
  );
}

const chapters = [
  [22, JudgeSlides], [23, JudgeSlides], [24, JudgeSlides],
  [25, PolicySlides], [26, PolicySlides],
  [30, PpoSlides], [31, BatchReuse], [32, ReuseAlgorithm],
];
const objectiveBuilds = ['', '-maximize', '-reveal', '-expectation', '-drift-question', '-kl', '-constraint', '-drift-example', '-drift-example-a', '-drift-example-b'];
const builds = chapters.flatMap(([slide, Component]) => [
  ...(slide === 23 ? ['', '-acceptable', '-other', '-reveal', '-finish', '-prompt', '-reply-a', '-reply-b'] : slide === 24 ? ['', '-network', '-score-a', '-save-a', '-focus-b', '-score-b', '-save-b', '-reveal', '-preference-values', '-target', '-loss', '-loss-values', '-backprop', '-finish', '-score-response'] : slide === 25 ? ['-question', '', '-prompt', '-reply', '-reveal', '-score', '-finish'] : slide === 26 ? objectiveBuilds : slide === 30 ? ['', '-batch-objective', '-projection', '-sample', '-gradient', '-trial', '-project', '-accepted'] : slide === 31 ? ['', '-question', '-reuse', '-repeat', '-target', '-cricket', '-saved-rows', '-likelihood', '-row-weights', '-mismatch', '-ratio'] : slide === 32 ? ['', '-ratio', '-score', '-update', '-repeat', '-refresh', '-projection-detail', '-without-projection', '-ppo-reveal', '-sft-penalty'] : ['', '-reveal', '-finish']).map((suffix,stage) => ({hash:'#slide-' + slide + suffix,slide,stage,Component})),
]).concat(['', '-cue', '-family', '-finish'].map((suffix, stage) => ({
  hash: '#slide-33' + suffix, slide: 33, stage, Component: StoryConclusion,
})), { hash: '#slide-34', slide: 34, stage: 0, Component: QuestionsSlide });

export const finaleHashes = builds.map(build => build.hash);
export default function TrainingFinale({index}) {
  const { Component, slide, stage } = builds[index];
  const comparisonRects = React.useRef(null);
  return <Component key={slide ?? 'break'} slide={slide} stage={stage} comparisonRects={comparisonRects}/>;
}
