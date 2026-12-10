import React from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';
import AttentionBlocks from './AttentionBlocks.jsx';

import './sft-loss.css';

const loss = katex.renderToString(String.raw`\mathcal L=-\frac1m\sum_{t=1}^{m}\log p_{\theta,W}(y_t\mid x,y_{<t})`);
const update = katex.renderToString(String.raw`W\leftarrow W-\eta\nabla_W\mathcal L`);
const translations = [
  ['I loved the film.', 'எனக்கு அந்தப் படம் மிகவும் பிடித்தது.'],
  ['It is raining.', 'மழை பெய்கிறது.'],
  ['The train arrived.', 'ரயில் வந்தது.'],
];

export default function SftLoss({ stage }) {
  return <section className={'deep-network-slide sft-slide sft-step-' + stage}>
    <h2>How SFT works</h2>
    <div className="sft-scene">
      <div className="sft-pairs">
        {translations.map(([english, tamil]) => <div className="sft-pair" key={english}>
          <span>{english}</span><b aria-hidden="true">→</b><span lang="ta">{tamil}</span>
        </div>)}
      </div>
      <div className="sft-model" aria-hidden={stage === 0}><AttentionBlocks withFace={false}/></div>
      {stage >= 1 && <div className="sft-output"><span aria-hidden="true">⟶</span> Translation loss</div>}
    </div>
    {stage >= 1 && <div className="sft-note" aria-live="polite">
      <div className="sft-equations">
        <div className="sft-loss-formula" dangerouslySetInnerHTML={{__html: loss}}/>
        {stage === 3 && <div className="sft-update-formula" dangerouslySetInnerHTML={{__html: update}}/>}
      </div>
      {stage >= 2 && <p key={stage}>{stage === 2
        ? 'Predict each Tamil token from the English sentence and the preceding Tamil tokens.'
        : 'Head-only example: update the output weights W while keeping transformer weights θ frozen. Full SFT may update θ as well.'}</p>}
    </div>}
  </section>;
}
