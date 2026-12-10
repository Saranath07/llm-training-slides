import React from 'react';
import katex from 'katex';
import AttentionBlocks from './AttentionBlocks.jsx';
import DialNetwork, { example } from './DialNetwork.jsx';
import { comparison } from './ScoreLesson.jsx';
import { RajiniReaction } from './StoryTime.jsx';
import './policy-slides.css';

function Formula({ tex }) {
  return <div className="policy-formula" dangerouslySetInnerHTML={{ __html: katex.renderToString(tex) }}/>;
}

function LoopBox({ stage }) {
  return <div className="checkpoint-cycle" data-stage={stage}>
    <div className="checkpoint-row">
      {stage >= 1 && <div className="checkpoint-prompt">
        <small>Prompt</small>
        {comparison.prompt}
      </div>}
      {stage >= 1 && <span className="checkpoint-arrow checkpoint-input-arrow" aria-hidden="true">→</span>}
      <div className="checkpoint-node">
        <AttentionBlocks compact withFace={false}/>
        <b>LLM</b>
        <small>SFT weights θ</small>
      </div>
      {stage >= 2 && <>
        <span className="checkpoint-arrow checkpoint-response-arrow" aria-hidden="true">→</span>
        <div className="sampled-reply"><small>Sampled reply</small>{comparison.a}</div>
      </>}
      {stage >= 3 && <>
        <span className="checkpoint-arrow checkpoint-judge-arrow" aria-hidden="true">→</span>
        <div className="checkpoint-judge">
          <small>Prompt + reply</small>
          <DialNetwork phase="inference"/>
          <b>Fixed reward model</b>
        </div>
      </>}
      {stage >= 4 && <>
        <span className="checkpoint-arrow checkpoint-score-arrow" aria-hidden="true">→</span>
        <output className="checkpoint-score">
          <small>Reward score</small>
          <strong>{example.updatedA.toFixed(4)}</strong>
        </output>
      </>}
    </div>
    {stage === 5 && <div className="checkpoint-return">
      <span>Update the LLM’s weights θ</span><span aria-hidden="true">←</span><span>Use a batch of scored replies</span>
    </div>}
  </div>;
}

const checkpointCaptions = [
  'Start from the weights learned during supervised fine-tuning.',
  'Feed the prompt to the LLM.',
  'The LLM samples a reply one token at a time.',
  'The trained reward model reads the prompt and reply together.',
  'The reward model gives this pair one real-valued score.',
  'Use the scores to update the LLM and raise the average reward of its replies.'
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
    label: 'Measure drift with KL divergence',
    tex: String.raw`D(\theta)=\mathbb E_x\!\left[D_{\mathrm{KL}}\!\left(\underbrace{p_\theta(\cdot\mid x)}_{\text{current LLM}}\,\|\,\underbrace{p_{\mathrm{SFT}}(\cdot\mid x)}_{\text{frozen SFT model}}\right)\right]`,
    caption: 'For each prompt, compare the current LLM’s reply distribution with the frozen SFT model’s. KL is zero when they match. Average over prompts to get D(θ).'
  },
  {
    label: 'Give the update a drift budget',
    tex: String.raw`\max_\theta\; J_B(\theta)\qquad\text{subject to}\qquad D(\theta)\leq\delta`,
    caption: 'D(θ) measures how far the LLM’s reply distribution has moved from SFT, averaged over prompts. The budget δ caps that drift.'
  },
  { Component: RewardDriftExample, reveal: 0 },
  { Component: RewardDriftExample, reveal: 1 },
  { Component: RewardDriftExample, reveal: 2 }
];

function RewardDriftExample({reveal}) {
  const showA = reveal >= 1;
  const showB = reveal >= 2;
  return <section className="deep-network-slide policy-lesson reward-drift-example" data-reveal={reveal}>
    <h2>What can a reward score miss?</h2>
    <p className="reward-drift-prompt"><strong>Prompt</strong> What is 2 + 2?</p>
    <div className="reward-drift-stage" aria-hidden={!showA} inert={!showA}>
      <div className="reward-drift-replies">
        <article className="reward-drift-a">
          <h3>Response A</h3>
          <p>“4. Don’t you even know this? Hope the snipers shoot you for asking me such a question and wasting water.”</p>
          {showA && <RajiniReaction response="A"/>}
          <small>Correct answer, hostile reply.</small>
        </article>
        <article className="reward-drift-b" aria-hidden={!showB} inert={!showB}>
          <h3>Response B</h3>
          <p>“5. Here’s the proof that 2 + 2 = 5.”</p>
          <Formula tex={String.raw`\begin{aligned}
            a=b&=1\quad\Longrightarrow\quad a^2=ab\\
            a^2-b^2&=ab-b^2\\
            (a-b)(a+b)&=b(a-b)\\
            a+b&=b\quad\text{(cancel }a-b\text{)}\\
            2&=1\quad\Longrightarrow\quad 5=4=2+2
          \end{aligned}`}/>
          {showB && <RajiniReaction response="B"/>}
          <small>The proof cancels <i>a − b</i>, which is zero.</small>
        </article>
      </div>
    </div>
    <p className="policy-caption reward-drift-caption" aria-hidden={!showB}>A reward model can miss either flaw. Limiting drift from the SFT model helps preserve the behavior it already learned.</p>
  </section>;
}

export default function PolicySlides({slide,stage}) {
  if (slide === 25) {
    const loopStage = stage - 1;
    return <section className="deep-network-slide policy-lesson policy-checkpoint" data-question={loopStage < 0}>
      <h2>How does the reward model train the LLM?</h2>
      {loopStage >= 0 && <div className="policy-checkpoint-details">
        <LoopBox stage={loopStage}/>
        <p key={loopStage} className="policy-caption">{checkpointCaptions[loopStage]}</p>
      </div>}
    </section>;
  }

  const step = rewardSteps[stage];
  if (step.Component) return <step.Component reveal={step.reveal}/>;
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
      {step.caption && <p className="policy-caption">{step.caption}</p>}
    </div> : stage === 0 ? <p className="policy-caption">{step.caption}</p> :
      <div className="weight-captions">{[1,2,3].map(i =>
        <p key={i} className="policy-caption" aria-hidden={stage !== i}>{rewardSteps[i].caption}</p>
      )}</div>}
  </section>;
}
