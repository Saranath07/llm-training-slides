import React from 'react';
import './pretraining-step.css';

const beats = [
  ['Read the prefix', 'The last position can attend to itself and earlier tokens. Arcs show one illustrative attention head.'],
  ['Predict the next token', 'The output is a probability distribution over the vocabulary. The next token in the training text is “example”.'],
  ['Score the observed token', 'Cross-entropy averages this penalty over the predicted positions in the batch.'],
  ['Send the gradient backward', 'Backpropagation computes how the batch loss changes with each model parameter θ.'],
  ['Update the weights', 'Gradient descent takes a step opposite the gradient. η is the learning rate. Repeat on the next batch.'],
];
const candidates = [['example', 76], ['illustration', 13], ['explanation', 7], ['other', 4]];

function TrainingDiagram({ stage }) {
  return <svg className="pretrain-diagram" viewBox="0 0 850 245" role="img" aria-label={`Causal Transformer predicting example from Then give an. ${beats[stage][0]}.`}>
    <defs>
      <marker id="train-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0l10 5-10 5z" fill="#596776"/></marker>
      <marker id="grad-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0l10 5-10 5z" fill="#a35569"/></marker>
    </defs>
    <text x="112" y="39" className="pt-label">Input tokens</text>
    {['Then','give','an'].map((word,i)=><g key={word}>
      <rect x={9+72*i} y="109" width="65" height="42" rx="8" fill={i===2?'#d5ede4':'#f0f5f2'} stroke="#719b8d"/>
      <text x={41+72*i} y="136">{word}</text>
    </g>)}
    <g fill="none" stroke="#67998b" className="context-arcs">
      <path d="M185 108Q117 34 41 105" strokeWidth="2.1"/>
      <path d="M185 108Q149 62 113 105" strokeWidth="3.2"/>
      <path d="M181 106c-22-31 23-31 9 0" strokeWidth="1.6"/>
    </g>
    <path d="M223 130h54" className="pt-wire" markerEnd="url(#train-arrow)"/>
    <text x="370" y="39" className="pt-label">Transformer</text>
    {[2,1,0].map(i=><rect className={stage===4?'pt-adjust':''} key={i} x={290+i*6} y={74+i*12} width="150" height="76" rx="10" stroke="#536379" strokeWidth="2" fill={['#bfdaeb','#cdbee8','#a5d8c8'][i]}/>)}
    <g fill="#fffdfa" stroke="#465364" strokeWidth="2.4">
      <ellipse cx="342" cy="100" rx="11" ry="15"/><ellipse cx="374" cy="99" rx="14" ry="17"/>
      <g className="pt-gaze" fill="#384653"><circle cx="338" cy="100" r="4"/><circle cx="369" cy="99" r="5"/></g>
      <path d="m359 110-5 9 8 1m-17 9q11 11 26-2" fill="none" strokeLinecap="round"/>
    </g>
    <g className="pt-reveal" opacity={stage>=1?1:0} aria-hidden={stage<1}>
      <path d="M461 130h51" className="pt-wire" markerEnd="url(#train-arrow)"/>
      <text x="678" y="39" className="pt-label">Next-token probabilities</text>
      {candidates.map(([word,p],i)=><g key={word} transform={`translate(0 ${77+31*i})`}>
        <text x="632" textAnchor="end" className="pt-small">{word}</text>
        <rect x="644" y="-11" width="120" height="10" rx="4" fill="#edf0ef"/>
        <rect x="644" y="-11" width={1.2*p} height="10" rx="4" fill={i===0?'#498d7b':'#a6b8b3'}/>
        <text x="804" className="pt-small">{p}%</text>
      </g>)}
      <text x="681" y="201" className="pt-note">Illustrative distribution</text>
    </g>
    {stage>=3 && <g className="pt-back"><path d="M724 211q0 18-20 18H389q-19 0-19-19v-25" fill="none" stroke="#a35569" strokeWidth="3" markerEnd="url(#grad-arrow)"/></g>}
  </svg>;
}

export default function PretrainingStep({ stage }) {
  return <section className="deep-network-slide pt-slide">
    <h2>{beats[stage][0]}</h2>
    <TrainingDiagram stage={stage}/>
    <div className="pt-caption" key={stage}>
      {stage===2 && <div className="pt-equation">ℓ = −ln P(example | Then give an) = −ln(0.76) ≈ 0.274</div>}
      {stage===3 && <div className="pt-equation">L = (ℓ₁ + ⋯ + ℓ<sub>N</sub>) / N <span>→</span> ∇<sub>θ</sub>L</div>}
      {stage===4 && <div className="pt-equation">θ ← θ − η ∇<sub>θ</sub>L</div>}
      <p>{beats[stage][1]}</p>
    </div>
  </section>;
}
