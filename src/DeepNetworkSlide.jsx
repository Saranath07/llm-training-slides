import React from 'react';
import './deep-network.css';

function NetworkDiagram({ hiddenLayers, trace = false }) {
  const sizes = [3, ...Array(hiddenLayers).fill(4), 2];
  const layers = sizes.map((size, column) =>
    Array.from({ length: size }, (_, row) => ({
      x: 180 + (column - (sizes.length - 1) / 2) * 53,
      y: 81 + (row - (size - 1) / 2) * 36,
    }))
  );

  return (
    <figure>
      <svg viewBox="0 0 360 162" aria-hidden="true">
        <g stroke="#a9b5c2" strokeWidth="1.2">
          {layers.slice(1).map((nodes, i) => nodes.flatMap(node =>
            layers[i].map(previous => (
              <line key={previous.y + '-' + node.y} x1={previous.x} y1={previous.y} x2={node.x} y2={node.y} />
            ))
          ))}
        </g>
        {trace && layers.slice(1).map((nodes, i) => {
          const from = nodes[1];
          const to = layers[i][1];
          return <line key={i} className="gradient-trace" pathLength="1" x1={from.x} y1={from.y} x2={to.x} y2={to.y}
            style={{ animationDelay: `${(hiddenLayers - i) * 0.24}s` }} />;
        })}
        {layers.map((nodes, i) => (
          <g key={i} fill={i === 0 ? '#a5d7c9' : i === layers.length - 1 ? '#c6b7e4' : '#b0c8ef'} stroke="#51647a" strokeWidth="1.5">
            {nodes.map(node => <circle key={node.y} cx={node.x} cy={node.y} r="9" />)}
          </g>
        ))}
      </svg>
      <figcaption>{hiddenLayers === 1 ? 'One hidden layer' : 'Five hidden layers'}</figcaption>
    </figure>
  );
}

export default function DeepNetworkSlide({ revealed }) {
  return (
    <section className="deep-network-slide" aria-label="Training early neural networks">
      <p className="depth-setup">Same digit images. Same labels. Start from random weights.</p>
      <div className="depth-comparison"><NetworkDiagram hiddenLayers={1} /><NetworkDiagram hiddenLayers={5} /></div>
      <h2 aria-hidden={!revealed}>Why did adding layers often make it harder<br className="depth-break" /> to reduce the training error?</h2>
    </section>
  );
}

function Digit() {
  return (
    <svg className="example-digit" viewBox="0 0 54 54" role="img" aria-label="Handwritten three">
      <rect x="1" y="1" width="52" height="52" rx="6" fill="#faf6ed" stroke="#c6bda9" />
      <path d="M15 15c17-12 35-5 10 10 25-3 16 28-9 14" fill="none" stroke="#423d38" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function GradientEquation({ depth }) {
  // Row derivatives compose from the loss back to a single first-layer weight.
  const hidden = Array.from({ length: depth }, (_, i) => <msub><mi>h</mi><mn>{depth - i}</mn></msub>);
  const chain = [<mi>L</mi>, <mi>z</mi>, ...hidden, <mi>w</mi>];
  const derivative = (a, b) => (
    <mfrac><mrow><mo>∂</mo>{a}</mrow><mrow><mo>∂</mo>{b}</mrow></mfrac>
  );
  return (
    <div className="gradient-equation">
      <math display="block">
        <mrow>
          {derivative(chain[0], chain.at(-1))}<mo>=</mo>
          {chain.slice(1).map((variable, i) => (
            <mrow key={i}>
              {i > 0 && <mo>·</mo>}
              {derivative(chain[i], variable)}
            </mrow>
          ))}
        </mrow>
      </math>
      <small><i>L</i> = loss · <i>z</i> = output scores · <i>h</i><sub>k</sub> = layer <i>k</i> activations · <i>w</i> = one first-layer weight</small>
    </div>
  );
}

export function TrainingStory({ slide }) {
  if (slide === 5 || slide === 6) {
    const shallow = slide === 5;
    return (
      <section className="deep-network-slide training-story">
        <h2>{shallow ? 'One hidden layer gets feedback directly' : 'Depth changes the return trip'}</h2>
        <div className="training-example">
          <Digit />
          <NetworkDiagram hiddenLayers={shallow ? 1 : 5} trace />
          <span>Guessed 8</span>
        </div>
        <GradientEquation depth={shallow ? 1 : 5} />
        <p>{shallow ? 'The output error travels back one step to the hidden layer.' :
          'Four extra hidden layers add four matrix factors. Each carries the gradient back one layer.'}</p>
      </section>
    );
  }



  return null;
}
