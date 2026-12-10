import React from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';
import './judge.css';

const loss = katex.renderToString(String.raw`\min_\theta\;\mathbb E_{(x,y_w,y_l)\sim D}\!\left[-\log\sigma\!\left(r_\theta(x,y_w)-r_\theta(x,y_l)\right)\right]`);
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

export default function JudgeSlides({ slide, stage = 0 }) {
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
  if (slide === 23) return <section className="deep-network-slide judge-slide">
    <h2>The same judge gives each reply a score</h2>
    <div className="judge-prompt">Why does a CPU cache help?</div>
    <div className="judge-model-flow" data-stage={stage}>
      <div className="judge-candidates"><Answer label="A" status="preferred answer" text={answers[0][1]} score={stage >= 1 ? answers[0][2] : undefined} preferred visible/><Answer label="B" status="other answer" text={answers[1][1]} score={stage >= 2 ? answers[1][2] : undefined} visible/></div>
      <div className="judge-box"><RewardNetwork/><strong>Reward model</strong><small>same parameters θ</small></div>
      <div className="judge-scores" aria-label="Illustrative model scores"><b key={stage >= 1 ? "scored-a" : "waiting-a"}>{stage >= 1 ? '0.82' : '?'}</b><span>versus</span><b key={stage >= 2 ? "scored-b" : "waiting-b"}>{stage >= 2 ? '0.31' : '?'}</b></div>
    </div>
    {stage >= 2 && <p className="judge-caption">Suppose the reader chose A. These example scores rank A above B by 0.51.</p>}
  </section>;
  const probability = katex.renderToString(String.raw`P_\theta(A\succ B\mid x)=\sigma(0.82-0.31)=\frac{1}{1+e^{-0.51}}\approx 0.625`);
  return <section className="deep-network-slide judge-slide reward-lesson">
    <h2>How does the reward network learn?</h2>
    <div className="reward-path">
      <div><small>Two separate inputs</small><span>Prompt + reply A</span><span>Prompt + reply B</span></div>
      <i aria-hidden="true">→</i>
      <div><RewardNetwork/><b>Shared weights θ</b></div>
      <i aria-hidden="true">→</i>
      <div><small>Reward scores</small><span>A · {scores.good}</span><span>B · {scores.weak}</span></div>
    </div>
    {stage >= 1 && <div className="reward-build">
      <p>The sigmoid turns the score gap into a predicted chance of preferring A.</p>
      <div className="judge-equation" dangerouslySetInnerHTML={{__html: probability}}/>
    </div>}
    {stage >= 2 && <div className="reward-build reward-training">
      <p>For each comparison in <i>D</i>, put the human’s choice first (<i>y</i><sub>w</sub>) and the other reply second (<i>y</i><sub>l</sub>).</p>
      <div className="judge-equation" dangerouslySetInnerHTML={{__html: loss}}/>
      <p>Backpropagate this loss to update the shared weights θ.</p>
    </div>}
  </section>;
}
