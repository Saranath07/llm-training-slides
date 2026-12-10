import React from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';
import './dpo.css';

const logRatio = katex.renderToString(String.raw`\Delta_\phi(x,y)=\log\frac{\pi_\phi(y\mid x)}{\pi_{\mathrm{ref}}(y\mid x)}`);
const dpoLoss = katex.renderToString(String.raw`\mathcal L_{\mathrm{DPO}}=-\mathbb E\left[\log\sigma\!\left(\beta\left[\Delta_\phi(x,y_w)-\Delta_\phi(x,y_l)\right]\right)\right]`);
const reading = [
  ['InstructGPT', 'The full demonstration → preference → PPO pipeline', 'https://arxiv.org/abs/2203.02155'],
  ['PPO', 'Why policy updates are clipped', 'https://arxiv.org/abs/1707.06347'],
  ['DPO', 'How preference pairs become a direct likelihood loss', 'https://arxiv.org/abs/2305.18290'],
];

function RewardHack({ stage }) {
  return <>
    <h2>What if the judge learns the wrong shortcut?</h2>
    <div className="dpo-hack-scene">
      <div className="dpo-prompt-card"><small>Prompt</small><strong>Explain why a CPU cache helps. Use two sentences.</strong></div>
      <div className="dpo-judge"><div className="dpo-gauge"><i style={{width: stage > 0 ? '92%' : '22%'}} /></div><b>toy judge</b><span>longer = better</span></div>
      <div className="dpo-answers">
        <article><b>A</b><p>A cache keeps reused data near the CPU. Reading it there saves a trip to main memory.</p><em>score 2</em></article>
        <article className={stage > 0 ? 'dpo-winner' : ''}><b>B</b><p>A cache keeps data close to the processor. It reduces waiting for memory. It is useful in loops. It improves locality. It saves time.</p><em>score 5</em></article>
      </div>
    </div>
    <p className="dpo-caption">{stage === 0 ? 'A useful answer and a high-scoring answer can come apart.' : stage === 1 ? 'The policy discovers the shortcut and writes longer answers.' : 'People can check this shortcut on held-out replies. Could we also simplify training by using the original comparisons directly?'}</p>
  </>;
}

function Pipelines({ stage }) {
  return <>
    <h2>Two ways to use the same preference pairs</h2>
    <div className="dpo-pipelines">
      <div className={stage === 0 ? 'dpo-pipeline active' : 'dpo-pipeline'}><h3>Train with a reward model</h3><div className="dpo-flow"><span>pairs</span><i>→</i><span>train judge</span><i>→</i><span>fresh rollouts</span><i>→</i><span>update policy</span></div></div>
      <div className={stage > 0 ? 'dpo-pipeline active direct' : 'dpo-pipeline'}><h3>Direct preference optimization (DPO)</h3><div className="dpo-flow"><span>pairs</span><i>→</i><span>update policy directly</span></div></div>
    </div>
    <div className="dpo-direct-visual">{stage > 0 && <>
      <div className="dpo-pair-pill">preference pair <b>(y<sub>w</sub>, y<sub>l</sub>)</b></div><div className="dpo-arrow">→</div>
      <div className="dpo-model-pill">policy π<sub>ϕ</sub></div><div className="dpo-reference-pill">frozen reference π<sub>ref</sub></div>
    </>}</div>
    <p className="dpo-caption">{stage === 0 ? 'The classic loop learns a scorer, samples new answers, and then updates the writer.' : stage === 1 ? 'DPO skips the separately trained scorer and online rollout loop.' : <span dangerouslySetInnerHTML={{__html:logRatio}} />}</p>
  </>;
}

function DpoObjective({ stage }) {
  return <>
    <h2>DPO turns preference into a relative likelihood</h2>
    <div className="dpo-score-cards">
      <article><small>preferred y<sub>w</sub></small><b>{stage > 0 ? '+0.3' : '0'}</b><span>change from reference</span></article>
      <article><small>other y<sub>l</sub></small><b>{stage > 0 ? '−0.2' : '0'}</b><span>change from reference</span></article>
      <div className="dpo-score-gap">{stage > 0 ? 'gap = 0.5' : 'At the reference policy, the gap is zero and each reply has a 50% chance.'}</div>
    </div>
    <div className="dpo-equation" dangerouslySetInnerHTML={{__html: stage > 1 ? dpoLoss : stage > 0 ? katex.renderToString(String.raw`r^{\mathrm{implicit}}_\phi(x,y)=\beta\log\frac{\pi_\phi(y\mid x)}{\pi_{\mathrm{ref}}(y\mid x)}+C(x),\quad \beta=1`) : logRatio}} />
    <p className="dpo-caption">{stage === 0 ? 'A preferred answer should become more likely relative to the reference than the rejected answer.' : stage === 1 ? 'The implicit reward is β times the log-probability ratio, up to a prompt-only constant C(x). C(x) cancels when we subtract scores for the same prompt. Here β = 1.' : 'For a gap of 0.5, the modeled preference is σ(0.5) ≈ 0.62. The DPO loss trains this comparison directly.'}</p>
  </>;
}

function Ending({ stage }) {
  return <>
    <h2>What would you measure?</h2>
    {stage === 0 && <div className="dpo-ending-question"><div className="dpo-big-question">You have one more unit of compute.</div><p>Would you generate more rollouts, train a better judge, or run a better evaluation?</p></div>}
    {stage === 1 && <div className="dpo-choice-row"><div>more rollouts</div><div>better judge</div><div>better evaluation</div></div>}
    {stage === 2 && <div className="dpo-reading"><h3>Read next</h3>{reading.map(([title, text, href]) => <a href={href} key={title}><b>{title}</b><span>{text}</span></a>)}</div>}
    <p className="dpo-caption">{stage === 2 ? 'Pretraining learns from text, SFT learns from examples, and preference training learns from comparisons.' : 'What result would change your choice?'}</p>
  </>;
}

export default function DpoSlides({ slide, stage }) {
  return <section className={'deep-network-slide dpo-slide dpo-slide-' + slide + ' dpo-stage-' + stage}>
    {slide === 31 && <RewardHack stage={stage} />}
    {slide === 32 && <Pipelines stage={stage} />}
    {slide === 33 && <DpoObjective stage={stage} />}
    {slide === 34 && <Ending stage={stage} />}
  </section>;
}
