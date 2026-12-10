import React from 'react';
import './task-pairs.css';
import { Thinker, SpeakingRobot } from './TaskCharacters.jsx';

import { review, pairs } from './review-example.js';

export default function TaskPairs({ stage }) {
  const pair = pairs[Math.min(stage - 2, pairs.length - 1)];
  return <section className="deep-network-slide task-pairs">
    <h2>{stage < 2 ? 'What tells the model which skill to use?' : stage < 5 ? 'One review, three different tasks' : 'Supervised fine-tuning'}</h2>
    {stage < 2 ? <div className="task-cue" style={{ visibility: stage === 1 ? 'visible' : 'hidden' }}>
      <svg viewBox="0 0 160 64" role="img" aria-label="Rajini’s glasses"><g stroke="#282728" strokeWidth="6" fill="#eae4d9" strokeLinejoin="round">
        <path d="M12 18q28-5 58-1l-3 28q-1 8-11 9H29q-12 0-14-11Zm78-1q27-4 57 0l-4 27q-1 8-10 9h-26q-12 0-14-10Z"/><path d="M69 22q10-8 22 0" fill="none"/></g></svg>
    </div> : <>
      <blockquote>“{review}”</blockquote>
      <div className="task-dialogue" key={pair[0]}>
        <div className="task-speaker">
          <div className="task-thought">{pair[0]}</div>
          <Thinker/>
        </div>
        <div className="task-speaker">
          <div className="task-speech" aria-label="Target response" lang={stage === 3 ? 'ta' : 'en'}>
            {pair[1].split(' ').map((word, i) => <span key={i} style={{ animationDelay: (0.25 + i * 0.09) + 's' }}>{word} </span>)}
          </div>
          <SpeakingRobot/>
        </div>
      </div>
    </>}
    {stage === 5 && <p className="task-foot">Start with pretrained weights. Train on the demonstrated response, one target token per position.</p>}
  </section>;
}
