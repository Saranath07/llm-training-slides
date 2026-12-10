import React, { useEffect, useRef, useState } from 'react';
import AttentionBlocks from './AttentionBlocks.jsx';

const sample = 'toaster velvet seven sideways spoon gravity Tuesday mitten blinks.'.split(' ');

function FeedbackLoop({ stage }) {
  const [count, setCount] = useState(stage === 2 ? sample.length : 0);
  const output = useRef(null);
  const destination = useRef(null);
  const word = sample[count];

  useEffect(() => {
    if (stage !== 1) return;
    if (!word) {
      const restart = window.setTimeout(() => setCount(0), 2400);
      return () => window.clearTimeout(restart);
    }
    let flight;
    const timer = window.setTimeout(() => {
      const from = output.current.getBoundingClientRect();
      const to = destination.current.getBoundingClientRect();
      const dx = to.left - from.left;
      const dy = to.top - from.top;
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      flight = output.current.animate([
        { transform: 'translate(0, 0)' },
        { transform: `translate(${dx * .5}px, ${dy * .5 - 46}px)` },
        { transform: `translate(${dx}px, ${dy}px)` },
      ], { duration: reduced ? 0 : 850, easing: 'ease-in-out', fill: 'forwards' });
      flight.onfinish = () => setCount(count + 1);
    }, 850);
    return () => { window.clearTimeout(timer); flight?.cancel(); };
  }, [count, stage, word]);

  return <div className="bridge-scene feedback-scene">
    <figure>
      <blockquote className="feedback-prefix">
        Then give an{sample.slice(0, count).map(token => <React.Fragment key={token}> <span>{token}</span></React.Fragment>)}
        {stage === 1 && word && <> <span className="feedback-slot" ref={destination} aria-hidden="true">{word}</span></>}
      </blockquote>
      <figcaption>Input so far</figcaption>
    </figure>
    <span aria-hidden="true">→</span>
    <AttentionBlocks withFace={false} />
    <span aria-hidden="true">→</span>
    <figure>
      <div className="feedback-output">
        {stage === 0 ? '?' : word && <span className="feedback-token" key={count} ref={output}>{word}</span>}
      </div>
      <figcaption>Next token</figcaption>
    </figure>
  </div>;
}

export default function FirstGuess({ stage }) {
  return (
    <section className="deep-network-slide bridge-slide first-guess">
      <h2>Generating with random weights</h2>
      <FeedbackLoop key={stage} stage={stage} />
      <p className="guess-question" aria-hidden={stage < 2}>The text says “example”. How could the model make that word more likely?</p>
    </section>
  );
}
