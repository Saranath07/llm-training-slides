import React from 'react';
import ScoreLesson, { comparison } from './ScoreLesson.jsx';
import 'katex/dist/katex.min.css';
import './judge.css';
import { FamilyTableau } from './StoryTime.jsx';

const scores = { good: 0.82, weak: 0.31 };

function Judge({ active = false }) {
  return <svg className="judge-character" viewBox="0 0 180 150" role="img" aria-label="A cartoon reward model judge">
    <path d="M30 140q60-14 120 0" fill="none" stroke="#d5cabc" strokeWidth="5"/>
    <path d="M53 77q-3-36 37-40 38 5 37 42l-7 34H63Z" fill="#91bcae" stroke="#3e5653" strokeWidth="4"/>
    <circle cx="77" cy="70" r="12" fill="#fff" stroke="#3e5653" strokeWidth="3"/><circle cx="103" cy="70" r="12" fill="#fff" stroke="#3e5653" strokeWidth="3"/>
    <circle className={active ? 'judge-look' : ''} cx="79" cy="70" r="5" fill="#3e5653"/><circle className={active ? 'judge-look' : ''} cx="101" cy="70" r="5" fill="#3e5653"/>
    <path d="m88 80 5 7-10 0Zm-11 15q15 10 30 0" fill="none" stroke="#3e5653" strokeWidth="3" strokeLinecap="round"/>
    <path d="M50 58q39-28 80 0" fill="none" stroke="#53675e" strokeWidth="8" strokeLinecap="round"/>
    <path d="M57 115v20m66-20v20M42 137h30m35 0h30" fill="none" stroke="#3e5653" strokeWidth="7" strokeLinecap="round"/>
  </svg>;
}

export function RewardNetwork() {
  const layers = [[28, 62, 96], [16, 48, 80, 112], [28, 62, 96], [62]];
  const x = i => 12 + i * 47;
  return <svg className="reward-network" viewBox="0 0 166 128" role="img" aria-label="Neural network with a single score output">
    {layers.slice(0, -1).map((layer, i) => layer.map(y =>
      layers[i + 1].map(z => <line key={i + '-' + y + '-' + z} x1={x(i)} y1={y} x2={x(i+1)} y2={z} />)))}
    {layers.map((layer, i) => layer.map(y => <circle key={i + '-' + y} cx={x(i)} cy={y} r="6" />))}
  </svg>;
}

function Answer({ label, text, score, preferred, status, visible }) {
  return <article className={`judge-answer ${preferred ? 'preferred' : ''} ${visible ? 'is-visible' : ''}`}>
    <header><strong>{label}</strong><span>{status ?? (preferred ? 'preferred' : 'candidate')}</span></header>
    <p>{text}</p>
    {score !== undefined && <div className="judge-score"><span>r(x, y)</span><b>{score.toFixed(2)}</b><i style={{ width: `${score * 100}%` }}/></div>}
  </article>;
}

export default function JudgeSlides({ slide, stage = 0, comparisonRects }) {
  const film = React.useRef(null);
  React.useLayoutEffect(() => {
    if (slide !== 23) return;
    comparisonRects.current = null;
    if (stage !== 7) return;
    const figures = [...film.current.querySelectorAll('figure')];
    const measure = () => { comparisonRects.current = figures.map(el => el.getBoundingClientRect()); };
    measure();
    const observer = new ResizeObserver(measure);
    figures.forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, [slide, stage, comparisonRects]);
  const answers = [
    ['A', 'A CPU cache keeps frequently used data close to the processor. If a program reuses that data, it waits less for memory.', scores.good],
    ['B', 'A cache is like keeping your most-used tools on your desk. Reusing them avoids a trip to the storeroom.', scores.weak],
  ];
  if (slide === 22) return <section className="deep-network-slide judge-slide">
    <h2>Who scores the next reply?</h2>
    <div className="judge-prompt">Explain why a CPU cache makes some programs faster.</div>
    <div className="judge-answers">
      <Answer label="A" status="candidate 1" text={answers[0][1]} visible/>
      <Answer label="B" status="candidate 2" text={answers[1][1]} visible={stage >= 1}/>
    </div>
    {stage === 1 && <p className="judge-caption">A new reply arrives. How could we score it before anyone gives it a heart?</p>}
    {stage >= 2 && <div className="judge-verdict"><Judge active/><span>Teach a reward model to predict which reply people would choose.</span></div>}
  </section>;
  if (slide === 23) {
    return <section ref={film} className="deep-network-slide rajini-film" data-stage={stage}>
      <figure className="film-scenario">
        <figcaption key={stage >= 3 ? 'question' : 'scene'}>{stage >= 5 ? 'Prompt' : stage >= 3 ? 'Which ending would Rajini prefer?' : 'Scenario'}</figcaption>
        {stage >= 5 ? <p className="film-transcript">{comparison.prompt}</p> : <FamilyTableau stage={0}/>}
      </figure>
      {stage >= 1 && <div className="film-choices">
        <figure className="film-choice">
          <figcaption>{stage >= 6 ? 'Response A' : 'Response 1'}</figcaption>
          {stage >= 6 ? <p className="film-transcript">{comparison.a}</p> : <FamilyTableau stage={0} dancing/>}
          {stage >= 4 && <span className="rajini-vote" role="img" aria-label={stage >= 6 ? "Preferred response" : "Rajini prefers the ending where his family dances"}>{stage < 6 && <img src="rajini-face.png" alt=""/>}<b>♥</b></span>}
        </figure>
        {stage >= 2 && <figure className="film-choice">
          <figcaption>{stage >= 7 ? 'Response B' : 'Response 2'}</figcaption>
          {stage >= 7 ? <p className="film-transcript">{comparison.b}</p> : <FamilyTableau stage={1}/>}
        </figure>}
      </div>}
    </section>;
  }
  return <ScoreLesson stage={stage} comparisonRects={comparisonRects}/>;
}
