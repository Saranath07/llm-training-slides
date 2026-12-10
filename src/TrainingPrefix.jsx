import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import AttentionBlocks from './AttentionBlocks.jsx';

export default function TrainingPrefix({ named }) {
  const [stage, setStage] = useState(named ? 3 : 0);
  useEffect(() => {
    if (stage >= 2) return;
    const timer = window.setTimeout(() => setStage(stage + 1), stage === 0 ? 2000 : 2700);
    return () => window.clearTimeout(timer);
  }, [stage]);
  const source = useRef(null);
  const destination = useRef(null);
  const advanced = stage >= 2;

  useLayoutEffect(() => {
    if (stage !== 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const from = source.current.getBoundingClientRect();
    const to = destination.current.getBoundingClientRect();
    const flight = destination.current.animate([
      { transform: `translate(${from.left - to.left}px, ${from.top - to.top}px)` },
      { transform: 'translate(0, 0)' },
    ], { duration: 950, easing: 'ease-in-out' });
    return () => flight.cancel();
  }, [stage]);

  return <section className="deep-network-slide bridge-slide data-prefix">
    <h2>Which word goes back in?</h2>
    <div className="source-sentence"><small>Training set · one sentence</small>
      Then give an <span ref={source} className={stage === 1 ? 'data-token' : ''}>example</span>{' '}
      <span className={advanced ? 'data-token' : ''}>of</span> a program …
    </div>
    <div className="bridge-scene">
      <figure>
        <blockquote>Then give an{' '}{advanced && <span ref={destination} className="data-token incoming-token">example</span>}</blockquote>
        <figcaption>Model input</figcaption>
      </figure>
      <span aria-hidden="true">→</span><AttentionBlocks withFace={false}/><span aria-hidden="true">→</span>
      <figure>
        <div className="bridge-target">{advanced ? 'mittens' : 'toaster'}</div>
        <figcaption>Example guess</figcaption>
      </figure>
    </div>
    <div className={named ? "prefix-note method-reveal" : "prefix-note"}>
      {stage === 0 && 'The model guessed “toaster”. What does the text say?'}
      {stage === 1 && <>Train on “example”.<br/><i>Loss = −ln P(example | Then give an)</i></>}
      {stage === 2 && <>Now the input includes “example”. The next training target is “of”.</>}
      {stage === 3 && <>This is <strong>teacher forcing</strong>.</>}
    </div>
  </section>;
}
