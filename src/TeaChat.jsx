import React, { useEffect, useState } from 'react';
import './tea-chat.css';
import CacheCartoon from './CacheCartoon.jsx';

import { prompt, responses } from './cache-example.js';

function Teacup({ mood = 'host' }) {
  return (
    <svg className={`teacup cup-${mood}`} viewBox="0 0 90 82" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <g className="tea-steam" opacity=".55">
          <path d="M31 22c8-7-5-9 2-17m13 16c8-6-4-11 3-15" />
        </g>
        <ellipse cx="43" cy="70" rx="33" ry="4" fill="currentColor" opacity=".14" stroke="none"/>
        <path d="M65 33q22-8 16 8-4 10-19 11" strokeWidth="5"/>
        <path d="M12 29q26-8 54 0l-3 20q-2 16-20 16H35Q18 64 15 48Z" fill="var(--ceramic)"/>
        <ellipse cx="39" cy="29" rx="26" ry="4" fill="#ba8157"/>
        <path d="m32 64-3 6-7-1m25-5 3 6 7-1"/>
        {mood === 'curious' ? <g><circle cx="30" cy="44" r="8" fill="white"/><circle cx="48" cy="43" r="6" fill="white"/><path d="M26 48l-9 13m17-18h.1m16-2h.1" strokeWidth="3"/><ellipse cx="41" cy="56" rx="3" ry="4"/></g> :
          <g><ellipse cx="31" cy="44" rx="4" ry="6" fill="white"/><ellipse cx="48" cy="44" rx="4" ry="6" fill="white"/><path d="M32 45h.2m17 0h.2" strokeWidth="3"/><path d="M34 54q6 7 12-1"/></g>}
      </g>
    </svg>
  );
}

function Reply({ index, visible, answer = responses[index], cacheArt = true, children }) {
  return (
    <article className={`tea-reply reply-${index}`} data-visible={visible} aria-hidden={!visible}>
      <header><Teacup mood={index === 0 ? 'curious' : 'smiling'} /><strong>{index === 0 ? 'A.' : 'B.'}</strong>{cacheArt && <CacheCartoon puzzled={index === 0} />}</header>
      <p aria-label={answer}>{answer.split(' ').map((word, i) => (
        <React.Fragment key={i}><span className="tea-word" style={{ '--word-delay': `${130 + 38 * i}ms` }}>{word}</span>{' '}</React.Fragment>
      ))}</p>
      {children}
    </article>
  );
}

export default function TeaChat({ stage, compareReplies = false, highlightGoal = false }) {
  return (
    <section className="tea-slide" data-goal={highlightGoal} aria-labelledby="tea-title">
      <div className="tea-window">
        <header className="tea-brand">
          <h1 id="tea-title" aria-label="Chat GP Tea">Chat GP<Teacup /></h1>
        </header>
        <div className="tea-thread">
          <div className="tea-prompt" data-visible={stage >= 1} aria-hidden={stage < 1}><strong>You</strong><p>{prompt}</p></div>
          <div className="tea-replies">{responses.map((_, i) => <Reply key={i} index={i} visible={stage >= i + 2} />)}</div>
          {compareReplies && <h2 className="tea-comparison-caption">
            {highlightGoal ? 'Our goal is B. It explains the speedup in two sentences.' : 'Which reply would you send to the user?'}
          </h2>}
        </div>
      </div>
    </section>
  );
}

// Illustrative distributions, in response order; punctuation gets its own step.
const candidates = [
  [48, 'A', 28, 'It', 15],
  [56, 'explain', 22, 'describe', 14],
  [62, 'one', 19, 'me', 12],
  [76, 'illustration', 13, 'explanation', 7],
  [83, 'that', 8, 'showing', 5],
  [58, 'how', 24, 'when', 11],
  [54, 'workload', 26, 'loop', 13],
  [63, 'where', 19, 'with', 10],
  [52, 'can', 28, 'might', 14],
  [57, 'run', 24, 'gain', 12],
  [82, 'most', 9, 'greatly', 5],
  [69, 'caching', 18, 'this', 9],
  [88, 'and', 6, ',', 4],
];
const tokens = responses[0].match(/\w+|[^\w\s]/g);
const promptWords = prompt.split(' ');

export function TeaPretraining() {
  const [frame, setFrame] = useState(0);
  const promptDone = frame >= promptWords.length;
  const written = Math.max(0, frame - promptWords.length + 1);
  const complete = written === tokens.length;
  const index = Math.max(0, written - 1);
  const [top, alt, second, another, third] = candidates[index];
  const rows = [[tokens[index], top], [alt, second], [another, third], ['Other', 100 - top - second - third]];
  useEffect(() => {
    const delay = complete ? 2000 : promptDone ? 450 : 55;
    const timer = window.setTimeout(() => setFrame(complete ? 0 : frame + 1), delay);
    return () => window.clearTimeout(timer);
  }, [frame, complete, promptDone]);

  return <section className="tea-slide" aria-label="Next-token prediction">
    <div className="tea-window">
      <header className="tea-brand"><h1 aria-label="Chat GP Tea">Chat GP<Teacup /></h1></header>
      <div className="tea-thread">
        <div className="tea-prompt generation-prompt"><strong>You</strong>
          <p><span className="prompt-spacer" aria-hidden="true">{prompt}</span>
          <span>{promptWords.slice(0, frame).join(' ')}</span></p>
        </div>
        <div className="tea-generation">
          <div className="generated-reply"><Teacup mood="curious" />
            <p>{tokens.slice(0, written).map((token, i) =>
              <React.Fragment key={i}>{i && token !== '.' ? ' ' : ''}<span className="generated-word">{token}</span></React.Fragment>
            )}<span className="generation-cursor" aria-hidden="true" /></p>
          </div>
          <figure className="token-distribution" style={{ visibility: promptDone ? 'visible' : 'hidden' }}>
            <figcaption><i>P</i>(<i>y</i> = <b>{tokens[index]}</b> | context) = {top}%</figcaption>
            <ul>{rows.map(([word, percent], i) => <li key={i}>
              <span>{word}</span><div className="prob-track"><i style={{ width: percent + '%' }} /></div><span>{percent}%</span>
            </li>)}</ul>
            <small>Illustrative probabilities · context = prompt + preceding tokens</small>
          </figure>
        </div>
      </div>
    </div>
  </section>;
}

const cacheAnswers = [responses[1], 'A cache is like keeping the tools you use most on your desk. A program can run faster when the processor finds what it needs nearby instead of going back to main memory.'];
const ballots = [
  { prompt, answers: cacheAnswers, audience: 'a programmer figuring out why a loop runs slowly', label: 'CPU cache' },
  { prompt: 'Why does a triangle have half the area of a parallelogram with the same base and height?',
    answers: ['Draw a diagonal across a parallelogram. It splits the shape into two congruent triangles. Each has the original base and height, so each takes up half the area.', 'Two copies of the triangle fill the parallelogram.'],
    audience: 'a student learning geometry', label: 'Triangle area' },
];
const voteKey = 'chat-gp-tea-cache-triangle-v1';

function TrianglePair() {
  return <svg className="tea-triangles" viewBox="0 0 270 112" role="img" aria-label="Two congruent triangles share a diagonal and fill a parallelogram. Each occupies one half.">
    <g stroke="#415752" strokeWidth="2" strokeLinejoin="round">
      <path d="M22 94H198L244 16Z" fill="#b5dbc9"/>
      <path className="tea-triangle-copy" d="M22 94L244 16H68Z" fill="#f4d399"/>
    </g>
    <g textAnchor="middle" fontSize="22" fill="#344841"><text x="153" y="78">½</text><text x="111" y="49">½</text></g>
  </svg>;
}

function readBallots() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(voteKey));
    if (Array.isArray(saved) && saved.length === ballots.length && saved.every(row =>
      Array.isArray(row) && row.every(vote => vote === 0 || vote === 1))) return saved;
  } catch { /* Start an empty tally if storage is unavailable. */ }
  return ballots.map(() => []);
}

export function TeaVote({ stage }) {
  const [votes, setVotes] = useState(readBallots);
  useEffect(() => {
    try { sessionStorage.setItem(voteKey, JSON.stringify(votes)); } catch { /* The live tally still works. */ }
  }, [votes]);
  function record(choice) {
    setVotes(rows => rows.map((row, i) => i !== stage ? row :
      choice === null ? row.slice(0, -1) : [...row, choice]));
  }
  const round = ballots[stage];
  return <section className="tea-slide tea-vote"><div className="tea-window">
    <header className="tea-brand"><h1 aria-label="Chat GP Tea">Chat GP<Teacup/></h1></header>
    <div className="tea-thread">
      {round ? <>
        <div className="tea-prompt"><strong>You</strong><p>{round.prompt}</p></div>
        <h2 className="tea-comparison-caption">Which reply would you send to {round.audience}?</h2>
        <div className="tea-replies">{round.answers.map((answer,i) =>
          <Reply key={answer} index={i} visible answer={answer} cacheArt={false}>
            {stage === 1 && i === 1 && <TrianglePair/>}
            <button className="tea-heart" aria-label={`Add a heart to answer ${i === 0 ? 'A' : 'B'}`} onClick={() => record(i)}>
              <svg key={votes[stage].filter(v => v === i).length} data-liked={votes[stage].includes(i)} viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 21C9 18.6 2 13.5 2 8.4 2 2.6 9.3 1 12 6c2.7-5 10-3.4 10 2.4 0 5.1-7 10.2-10 12.6Z"/>
              </svg><output aria-live="polite">{votes[stage].filter(v => v === i).length}</output>
            </button>
          </Reply>)}</div>
        <footer>Show of hands · Tap one heart per person.
          <button disabled={!votes[stage].length} onClick={() => record(null)}>Undo last heart</button>
        </footer>
      </> : <><h2 className="tea-comparison-caption">Where did the room agree?</h2>
        {ballots.map((item,i) => <p className="tea-total" key={item.label}><strong>{item.label}</strong>
          <span>A · {votes[i].filter(v => v === 0).length}</span><span>B · {votes[i].filter(v => v === 1).length}</span></p>)}
        <p className="tea-comparison-caption">What drove your choice?</p></>}
    </div>
  </div></section>;
}

export function PreferenceSlide({ stage }) {
  const [votes] = useState(readBallots);
  const firstRound = votes.findIndex(row => row.length > 0);
  const illustrative = firstRound === -1;
  const roundIndex = illustrative ? 0 : firstRound;
  const chosen = votes[roundIndex][0] ?? 0;
  const example = ballots[roundIndex];
  const counts = illustrative ? [[17, 7], [10, 14]] : votes.map(row =>
    [0, 1].map(choice => row.filter(vote => vote === choice).length));
  const count = counts.reduce((total, [a, b]) => total + a + b, 0);

  return <section className="deep-network-slide preference-slide">
    <h2>{stage === 0 ? 'One vote gives us a triplet' : 'A dataset of preferences'}</h2>
    {stage === 0 ? <>
      <p>{illustrative ? 'Example vote' : 'One vote from the room'} · Answer {chosen ? 'B' : 'A'} was preferred for {example.audience}.</p>
      <div className="preference-example">
        <div><h3><i>x</i> · Shared prompt</h3>{example.prompt}</div>
        {[chosen, 1 - chosen].map((answer, i) => <div key={answer}>
          <h3><i>y<sub>{i ? 'l' : 'w'}</sub></i> · {i ? 'Other answer' : 'Preferred answer'}</h3>
          {example.answers[answer]}{roundIndex === 1 && answer === 1 && <TrianglePair/>}
        </div>)}
      </div>
    </> : <>
      <p>{illustrative ? 'Illustrative votes' : 'Votes from the room'} · {count} {count === 1 ? 'comparison' : 'comparisons'}</p>
      <table><thead><tr><th>Prompt (x)</th><th>Preferred (y<sub>w</sub>)</th><th>Other (y<sub>l</sub>)</th><th>Votes</th></tr></thead>
        <tbody>{counts.flatMap((row, i) => row.map((n, choice) => {
          return n > 0 && <tr key={i + '-' + choice}><td>{ballots[i].label}</td><td>{choice ? 'B' : 'A'}</td><td>{choice ? 'A' : 'B'}</td><td>{n}</td></tr>;
        }))}</tbody>
      </table>
      <p>Each vote contributes one triplet. Identical triplets are grouped here.</p>
      {stage === 2 && <h3 className="preference-question">How can we train a model to prefer one answer over another?</h3>}
    </>}
  </section>;
}
