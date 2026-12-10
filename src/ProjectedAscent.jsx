import React, { useLayoutEffect, useRef } from 'react';
import katex from 'katex';

const center = [1, 2, 1];
const gradient = [2, -1, 2];
const radius = 0.9;
const trial = center.map((v,i) => v + 0.5 * gradient[i]);
const accepted = center.map((v,i) => v + radius * gradient[i] / Math.hypot(...gradient));

function screen(offset) {
  const [x,y,z] = offset;
  return [153 + 101*(x-y)/Math.sqrt(2), 139 + 101*(x+y-2*z)/Math.sqrt(6)];
}
function position(weights) {
  return screen(weights.map((v,i) => v-center[i]));
}
function meridian(axis) {
  return Array.from({length:97}, (_,i) => {
    const angle = i*Math.PI/48;
    const v = [radius*Math.cos(angle),radius*Math.sin(angle)];
    v.splice(axis,0,0);
    return screen(v).join(',');
  }).join(' ');
}
const rows = [
  ['Initialize', String.raw`\theta\gets\theta_{\rm SFT}`],
  ['Sample a batch', String.raw`x_i\sim D_{\rm prompts},\quad \theta_{\rm samp}\gets\theta,\quad y_i\sim p_{\theta_{\rm samp}}(\cdot\mid x_i)`],
  ['Estimate the uphill direction', String.raw`g=\left.\nabla_\theta J_B(\theta)\right|_{\theta=\theta_{\rm samp}}`],
  ['Take a trial step', String.raw`\tilde\theta=\theta+\eta g`],
  ['Choose the nearest feasible weights', String.raw`\theta\gets\underset{u\in C}{\operatorname{argmin}}\|u-\tilde\theta\|_2^2`],
  ['Sample again at the accepted weights', String.raw`y\sim p_{\theta}(\cdot\mid x)`],
];
function MathLine({tex}) {
  return <span dangerouslySetInnerHTML={{__html:katex.renderToString(tex)}}/>;
}
export default function ProjectedAscent({stage}) {
  const intro = stage < 0;
  const definition = useRef(null);
  const centeredBounds = useRef(null);

  useLayoutEffect(() => {
    const equation = definition.current;
    if (intro) {
      const measure = () => { centeredBounds.current = equation.getBoundingClientRect(); };
      measure();
      const observer = new ResizeObserver(measure);
      observer.observe(equation);
      window.addEventListener('resize', measure);
      return () => {
        observer.disconnect();
        window.removeEventListener('resize', measure);
      };
    }

    const from = centeredBounds.current;
    centeredBounds.current = null;
    if (!from || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const to = equation.getBoundingClientRect();
    const scale = from.width / to.width;
    const animation = equation.animate([
      { transform:`translate(${from.left-to.left}px,${from.top-to.top}px) scale(${scale})` },
      { transform:'none' },
    ], {duration:650, easing:'cubic-bezier(.35,0,.2,1)'});
    return () => animation.cancel();
  }, [intro]);

  const start = position(center), end = position(trial), boundary = position(accepted);
  const point = stage >= 4 ? boundary : stage === 3 ? end : start;
  return <section className="deep-network-slide projection-slide projected-ascent" data-intro={intro}>
    <h2>Projected gradient ascent</h2>
    <div className="projection-columns"><div className="projection-math">
      <div className="projected-batch-definition" ref={definition}><MathLine tex={String.raw`\displaystyle J_B(\theta)=\mathbb E_{(x,y)\sim B}\!\left[r(x,y)\sum_{t=1}^m\log p_\theta(y_t\mid x,y_{<t})\right]`}/></div>
      {!intro && <div className="projected-steps">
        <div className="projection-objective"><MathLine tex={String.raw`\max_{\theta\in C}J_B(\theta),\quad C=\{u:D(u)\le\delta\}`}/></div>
        <ol>{rows.slice(0,stage+1).map(([label,tex],i)=><li key={label} aria-current={i===stage?'step':undefined}><span>{label}</span><MathLine tex={tex}/></li>)}</ol>
      </div>}
    </div>{!intro && <figure className="projection-example">
      <svg viewBox="0 0 360 260" role="img" aria-label="Illustrative feasible ball centered at the SFT weights. The trial step leaves the ball and projects to its boundary.">
        <circle cx={start[0]} cy={start[1]} r={101*radius} fill="#e7f2eb" stroke="#759383"/>
        {[0,1,2].map(axis=><polyline key={axis} points={meridian(axis)} fill="none" stroke="#9cb8a5"/>)}
        {['θ₁','θ₂','θ₃'].map((label,i)=>{
          const v=[0,0,0]; v[i]=1.45;
          const [x,y]=screen(v);
          return <g key={label}><path d={`M${start} L${x},${y}`} stroke="#8a9c90"/><text x={x} y={y-4}>{label}</text></g>;
        })}
        <text x={start[0]-32} y={start[1]+21}>SFT</text>
        {stage>=2 && <path className="projection-line" pathLength="1" d={`M${start} L${stage===2?boundary:end}`} stroke="#587998" strokeWidth="3"/>}
        {stage>=3 && <g><circle cx={end[0]} cy={end[1]} r="4" fill="#ad6940"/><text x={end[0]+7} y={end[1]-5}>Trial</text></g>}
        {stage>=4 && <g><path className="projection-line" pathLength="1" d={`M${end} L${boundary}`} stroke="#a5633d" strokeWidth="3"/><text x={boundary[0]+4} y={boundary[1]+19}>Accepted</text></g>}
        <circle className="projection-moving-point" style={{transform:`translate(${point[0]}px,${point[1]}px)`}} r="6" fill="#285d46" stroke="white" strokeWidth="2"/>
      </svg>
      <figcaption>For this example, project onto a ball in weight space.<br/><MathLine tex={String.raw`\|u-\theta_{\rm SFT}\|_2\le0.9`}/></figcaption>
    </figure>}</div>
  </section>;
}
