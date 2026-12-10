import React from 'react';
import './language-bridge.css';
import AttentionBlocks from './AttentionBlocks.jsx';

const headings = ['Can a model learn from the words alone?', 'Pretrain on the next token', 'Fine-tune the same model for sentiment'];

export default function LanguageBridge({ stage }) {
  const classify = stage === 2;
  return <section className="deep-network-slide bridge-slide">
    <h2>{headings[stage]}</h2>
    <div className="bridge-scene">
      <figure>
        <blockquote>“I’d <span className="attended-word">watch</span> it {classify ? 'again.' : '…'}”</blockquote>
        <figcaption>{classify ? 'Labeled review' : 'Review so far'}</figcaption>
      </figure>
      <span aria-hidden="true">→</span>
      <AttentionBlocks withFace={false} />
      <span aria-hidden="true">→</span>
      <figure key={stage}>
        <div className="bridge-target">{classify ? <span role="img" aria-label="Smiling face">😊</span> : stage === 1 ? 'again' : '?'}</div>
        <figcaption>{classify ? 'Positive' : stage === 1 ? 'Next token in the text' : 'Next token?'}</figcaption>
      </figure>
    </div>
  </section>;
}
