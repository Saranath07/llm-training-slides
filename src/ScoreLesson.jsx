import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import katex from 'katex';
import DialNetwork, { example, scoreTrainedPair } from './DialNetwork.jsx';
import PreferenceCurve from './PreferenceCurve.jsx';
import './score-lesson.css';

export const comparison = {
  prompt: 'Why can a CPU run a loop faster the second time it reads the same data?',
  a: 'If the data is still in the CPU cache, the CPU can read it there instead of waiting for main memory again.',
  b: 'The CPU has seen the data before, so the loop runs faster.',
};

const scoringPairs = [
  { prompt: comparison.prompt, response: comparison.a, features: [1,.25,.5] },
  { prompt: 'Translate “It is raining” into Tamil.', response: 'மழை பெய்கிறது.', features: [.9,.15,.7] },
  { prompt: 'What is half the area of a 6 cm by 4 cm rectangle?', response: 'The rectangle has an area of 24 cm². Half is 12 cm².', features: [.7,.4,1] },
  { prompt: 'Summarize “The film was long, but I loved it.”', response: 'The viewer disliked the film.', features: [.1,.9,.15] },
];

const growingParts = ['[data-role="prompt"]', '[data-role="a"]', '.score-model'];

function ScoringLoop({trainingBounds}) {
  const scene = useRef(null);
  useLayoutEffect(() => {
    if (!trainingBounds || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const animations = growingParts.map((selector,i) => {
      const el = scene.current.querySelector(selector);
      const from = trainingBounds[i], to = el.getBoundingClientRect();
      return el.animate([
        { transformOrigin:'top left', transform:`translate(${from.left-to.left}px,${from.top-to.top}px) scale(${from.width/to.width},${from.height/to.height})` },
        { transformOrigin:'top left', transform:'none' },
      ], {duration:850,easing:'cubic-bezier(.35,0,.2,1)'});
    });
    return () => animations.forEach(animation => animation.cancel());
  }, [trainingBounds]);
  const [frame,setFrame] = useState(0);
  useEffect(() => {
    const timer = window.setInterval(() => setFrame(i => (i+1)%scoringPairs.length), 2200);
    return () => window.clearInterval(timer);
  }, []);
  const pair = scoringPairs[frame];
  return <section ref={scene} data-growing={Boolean(trainingBounds) && frame===0} className="score-lesson scoring-loop" data-inference="true">
    <header className="diagram-title">Scoring responses</header>
    <div className="score-workspace">
      <div className="score-inputs" key={'pair-'+frame}>
        <article data-role="prompt" data-active="true"><strong>Prompt</strong><p>{pair.prompt}</p></article>
        <article data-role="a" data-active="true"><strong>Response</strong><p>{pair.response}</p></article>
      </div>
      <figure className="score-model"><figcaption>Trained reward network</figcaption><DialNetwork key={frame} phase="inference"/></figure>
      <output className="inference-score" key={'score-'+frame}><small>Reward score</small><b>{scoreTrainedPair(pair.features).toFixed(4)}</b></output>
    </div>
  </section>;
}

function Equation({tex}) {
  return <span dangerouslySetInnerHTML={{__html:katex.renderToString(tex)}}/>;
}

function EquationReveal({visible, children, as: Element = 'div'}) {
  return <Element className="equation-reveal" data-visible={visible} aria-hidden={!visible} inert={!visible}>
    <span className="equation-reveal-content">{children}</span>
  </Element>;
}
const preferredReply = String.raw`y_{\text{preferred}}`;
const otherReply = String.raw`y_{\text{not preferred}}`;
const rewardGap = String.raw`r_\phi(x,${preferredReply})-r_\phi(x,${otherReply})`;
const format = n => n.toFixed(2);

export default function ScoreLesson({stage: reveal, comparisonRects}) {
  const stage = Math.min(reveal, 13);
  const showUpdate = stage === 13;
  const inference = reveal === 14;
  const inputs = useRef(null);
  const trainingScene = useRef(null);
  const trainingBounds = useRef(null);
  useLayoutEffect(() => {
    if (!showUpdate || inference) return;
    const el = trainingScene.current;
    const measure = () => {
      trainingBounds.current = growingParts.map(selector => el.querySelector(selector).getBoundingClientRect());
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [showUpdate, inference]);
  const bActive = stage >= 4;
  const gap = example.a - example.b;
  useLayoutEffect(() => {
    const previous = comparisonRects.current;
    if (stage !== 0 || !previous) return;
    comparisonRects.current = null;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const animations = [...inputs.current.children].map((el,i) => {
      const from = previous[i], to = el.getBoundingClientRect();
      return el.animate([{ transform: `translate(${from.x-to.x}px,${from.y-to.y}px) scale(${from.width/to.width},${from.height/to.height})` }, {transform:'none'}], {duration:700,easing:'ease-in-out'});
    });
    return () => animations.forEach(animation => animation.cancel());
  }, [stage, comparisonRects]);

  const phase = showUpdate ? 'updated' : stage === 12 ? 'backprop' : stage >= 7 ? 'compare' : bActive ? 'b' : 'a';
  return <div className="reward-lesson-scene">
  <section ref={trainingScene} className="score-lesson score-training" data-leaving={inference}
    aria-hidden={inference} inert={inference}>
    <header className="diagram-title">Learning a reward from one preference</header>
    <div className="score-workspace">
      <div className="score-inputs" ref={inputs}>
        {Object.entries(comparison).map(([key,text]) => {
          const active = key === 'prompt' || (bActive ? key === 'b' : key === 'a');
          return <article key={key} data-role={key} data-active={active}>
            <strong>{key === 'prompt' ? 'Prompt' : 'Response '+key.toUpperCase()}{key === 'a' && <span aria-label="Human preference"> ♥</span>}</strong>
            <p>{text}</p>
          </article>;
        })}
      </div>
      {stage >= 1 && <figure className="score-model">
        <figcaption>Reward network</figcaption>
        <DialNetwork phase={phase}/>
      </figure>}
      {['A','B'].map((name,i) => {
        const showAt = i ? 5 : 2;
        if (stage < showAt) return null;
        return <output key={name} className={'score-number score-'+name} data-saved={stage > showAt}>
          <small>{stage === showAt ? 'Real-valued score' : showUpdate ? 'Before update' : 'Saved score'} · {name}</small><b>{(i ? example.b : example.a).toFixed(4)}</b>
        </output>;
      })}
    </div>
    <EquationReveal visible={stage >= 7}><div className="score-calculation">
      <PreferenceCurve gap={gap} probability={example.probability}/>
      <div className="diagram-equations">
        <EquationReveal visible={stage < 9}><small>For prompt <i>x</i>, A is the preferred reply and B is the other reply. Both scores use weights φ.</small></EquationReveal>
        <EquationReveal visible={stage < 9}><span className="equation-row"><strong>Preference</strong><span>
          <Equation tex={String.raw`\begin{aligned}&P(${preferredReply}\succ ${otherReply}\mid x)\\&\quad=\sigma\!\left(${rewardGap}\right)\end{aligned}`}/>
          <EquationReveal as="span" visible={stage >= 8}><small><Equation tex={String.raw`p_A\approx\sigma\!\left(${example.a.toFixed(4)}-(${example.b.toFixed(4)})\right)\approx ${example.probability.toFixed(3)}`}/></small></EquationReveal>
        </span></span></EquationReveal>
        <EquationReveal visible={stage >= 9}><span className="equation-row"><strong>Target</strong><span>
          <Equation tex={String.raw`(t_A,t_B)=(1,0)`}/>
          <small>The human chose A.</small>
        </span></span></EquationReveal>
        <EquationReveal visible={stage >= 9 && stage <= 11}><span className="equation-row"><strong>Binary cross-entropy</strong>
          <Equation tex={String.raw`\mathcal L=-\big[t_A\log p_A+t_B\log(1-p_A)\big]`}/>
        </span></EquationReveal>
        <EquationReveal visible={stage >= 10}><span className="equation-row"><strong>Loss</strong><span>
          <EquationReveal as="span" visible={stage <= 11}><small><Equation tex={String.raw`-\big[1\cdot\log p_A+0\cdot\log(1-p_A)\big]=-\log p_A`}/></small></EquationReveal>
          <Equation tex={String.raw`\mathcal L(\phi)=-\log\sigma\!\left(${rewardGap}\right)`}/>
          <EquationReveal as="span" visible={stage >= 11}><small><Equation tex={String.raw`\mathcal L(\phi)\approx-\log\sigma\!\left(${example.a.toFixed(4)}-(${example.b.toFixed(4)})\right)\approx ${example.loss.toFixed(3)}`}/></small></EquationReveal>
        </span></span></EquationReveal>
        <EquationReveal visible={stage >= 12}><span className="equation-row"><strong>Backprop</strong><Equation tex={String.raw`\nabla_\phi\mathcal L=(1-p_A)(\nabla_\phi r_B-\nabla_\phi r_A)`}/></span></EquationReveal>
        <EquationReveal visible={showUpdate}><span className="equation-row"><strong>Update</strong><span>
          <Equation tex={String.raw`\phi\gets\phi-\alpha\,\nabla_\phi\mathcal L`}/>
          <small>New scores · A {format(example.updatedA)} · B {format(example.updatedB)}</small>
        </span></span></EquationReveal>
      </div>
    </div></EquationReveal>
  </section>
  {inference && <ScoringLoop trainingBounds={trainingBounds.current}/>}
  </div>;
}
