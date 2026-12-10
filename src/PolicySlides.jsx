import React from 'react';
import katex from 'katex';
import { RewardNetwork } from './JudgeSlides.jsx';
import './policy-slides.css';

function Formula({ tex }) {
  return <div className="policy-formula" dangerouslySetInnerHTML={{ __html: katex.renderToString(tex) }}/>;
}

function ModelStack({ label }) {
  return <div className="model-stack">
    <svg viewBox="0 0 100 85" aria-hidden="true">
      {[36, 23, 10].map(y => <path key={y} d={`M8 ${y+15} 50 ${y} 92 ${y+15}v9L50 ${y+40} 8 ${y+24}Z`}/>)}
    </svg>
    <span>{label}</span>
  </div>;
}

function LoopBox({ stage }) {
  return <div className="checkpoint-cycle" data-stage={stage}>
    <div className="checkpoint-row">
      <div className="checkpoint-node">
        <ModelStack label="LLM"/>
        <small>{stage === 2 ? 'Updated weights φ′' : 'SFT weights φ'}</small>
      </div>
      <span aria-hidden="true">→</span>
      <div className="sampled-reply"><small>Sampled reply</small>“The cache keeps data near the CPU.”</div>
      {stage >= 1 && <>
        <span aria-hidden="true">→</span>
        <div className="checkpoint-judge"><RewardNetwork/><b>Fixed reward model</b><small>Reward for this reply</small><strong>+1.4</strong></div>
      </>}
    </div>
    {stage === 2 && <div className="checkpoint-return">
      <span className="return-tip" aria-hidden="true">▲</span>
      <span>Update the LLM’s weights</span><span aria-hidden="true">←</span><span>Use the reply’s reward</span>
    </div>}
  </div>;
}

const checkpointCaptions = [
  'The SFT checkpoint is the LLM’s saved weights. Given “Why does a CPU cache help?”, this LLM already generates a reply.',
  'For this prompt, the reward model gives the sampled reply a score of +1.4.',
  'The writer learns from many scored replies. The aim is to raise the average reward of the replies it generates.'
];

const rewardSteps = [
  {
    label: 'The SFT objective',
    tex: String.raw`\displaystyle\min_\theta\;\left[-\frac{1}{m}\sum_{t=1}^{m}\log p_\theta(y_t\mid x,y_{<t})\right]`,
    caption: 'Adjust the trainable weights to increase the average log-probability of the demonstrated translation’s tokens.'
  },
  {
    label: 'Maximize the same log-likelihood',
    tex: String.raw`\displaystyle\max_\theta\;\frac{1}{m}\sum_{t=1}^{m}\log p_\theta(y_t\mid x,y_{<t})`,
    caption: 'The same weights minimize the negative log-likelihood and maximize the log-likelihood.'
  },
  {
    label: 'Weight a sampled reply by its reward',
    tex: String.raw`\displaystyle\max_\theta\;\underbrace{\textcolor{#286747}{r(x,y)}}_{\text{reward}}\;\times\;\sum_{t=1}^{m}\log p_\theta(y_t\mid x,y_{<t})`,
    caption: 'Sample a reply. Add its token log-probabilities to get its log-probability as a whole. A reward of +1.4 weights that sum by 1.4.'
  },
  {
    label: 'Average over the sampled batch',
    tex: String.raw`\displaystyle\max_\theta\;\mathbb E_{(x,y)\sim B}\!\left[r(x,y)\,\sum_{t=1}^m\log p_\theta(y_t\mid x,y_{<t})\right]`,
    caption: 'Average over sampled replies, holding their scores fixed. At the weights that generated the batch, this gradient estimates the gradient of expected reward.'
  },
  {
    label: 'How can we reward better replies and still stay close to the SFT model?',
    caption: 'For the same prompt, how much have the probabilities of possible replies changed?'
  },
  {
    label: 'Compare the two models on the same prompt',
    tex: String.raw`D(\theta)=\mathbb E_x\!\left[D_{\mathrm{KL}}\!\left(\underbrace{p_\theta(\cdot\mid x)}_{\text{current LLM}}\,\|\,\underbrace{p_{\mathrm{SFT}}(\cdot\mid x)}_{\text{frozen SFT model}}\right)\right]`,
    caption: 'KL divergence is zero when the two reply distributions match. Average it over prompts to measure overall drift.'
  },
  {
    label: 'Give the update a drift budget',
    tex: String.raw`\max_\theta\; J_B(\theta)\qquad\text{subject to}\qquad D(\theta)\leq\delta`,
    caption: 'Choose a budget δ. Improve the reward-weighted batch objective while keeping average divergence within that budget.'
  }
];

export default function PolicySlides({slide,stage}) {
  if (slide === 25) return <section className="deep-network-slide policy-lesson">
    <h2>How does the reward model train the LLM?</h2>
    <LoopBox stage={stage}/>
    <p key={stage} className="policy-caption">{checkpointCaptions[stage]}</p>
  </section>;

  const step = rewardSteps[stage];
  return <section className={'deep-network-slide policy-lesson sft-equivalence' + (stage ? ' compared' : '') + (stage >= 4 ? ' drift-stage' : '')}>
    <div className="sft-minimum">
      <h2>The SFT objective</h2>
      <Formula tex={rewardSteps[0].tex}/>
    </div>
    {stage > 0 && <div className="sft-maximum">
      <h2>{stage >= 3 ? <>Batch surrogate <i>J</i><sub>B</sub>(θ)</> : 'Maximize the log-likelihood'}</h2>
      <div className={'weighted-expression' + (stage >= 2 ? ' with-reward' : '') + (stage >= 3 ? ' with-expectation' : '')}>
        <Formula tex={String.raw`\displaystyle\max_\theta`}/>
        <div className="expectation-factor" aria-hidden={stage < 3}><Formula tex={String.raw`\displaystyle\mathbb E_{(x,y)\sim B}\Bigg[`}/></div>
        <div className="reward-factor" aria-hidden={stage < 2}>
          <div><Formula tex={String.raw`\underbrace{r(x,y)}_{\text{reward}}\;\times\;`}/></div>
        </div>
        <Formula tex={stage >= 2
          ? String.raw`\displaystyle\sum_{t=1}^{m}\log p_\theta(y_t\mid x,y_{<t})`
          : String.raw`\displaystyle\frac{1}{m}\sum_{t=1}^{m}\log p_\theta(y_t\mid x,y_{<t})`}/>
        <div className="expectation-factor" aria-hidden={stage < 3}><Formula tex={String.raw`\Bigg]`}/></div>
      </div>
    </div>}
    {stage >= 4 ? <div className="drift-focus" key={stage}>
      <h2>{step.label}</h2>
      {step.tex && <Formula tex={step.tex}/>}
      <p className="policy-caption">{step.caption}</p>
    </div> : stage === 0 ? <p className="policy-caption">{step.caption}</p> :
      <div className="weight-captions">{[1,2,3].map(i =>
        <p key={i} className="policy-caption" aria-hidden={stage !== i}>{rewardSteps[i].caption}</p>
      )}</div>}
  </section>;
}
