import React from 'react';
import './layer-training.css';

const titles = [
  'Could we train this network two layers at a time?',
  'Zoom in on the first set of weights',
  'Can those features reconstruct the input?',
  'What can the network learn without a label?',
  'Use the learned features as the next input',
  'Repeat one layer higher',
  'Start the classifier with the weights we learned',
];
const captions = [
  'Start with unlabeled digit images and three hidden layers.',
  'A pattern of lit pixels activates a pattern of hidden units.',
  'The hidden units use the same connections in reverse to rebuild the 3 in pixels.',
  'Across many images, the hidden units can learn recurring strokes and curves without being told which digit they form.',
  'Keep the first set of weights. Train the second pair on the hidden patterns produced by the first.',
  'Keep both trained sets. Train the third pair on the second layer’s patterns.',
  'Keep all three sets of weights, add a fresh output layer, then fine-tune the whole network with digit labels.',
];
const sizes = [6, 5, 5, 4, 3];
const names = ['Pixels', 'Hidden 1', 'Hidden 2', 'Hidden 3', 'Output'];
const nodes = sizes.map((size, k) => Array.from({ length: size }, (_, j) => ({
  x: 120 + 126 * k, y: 121 + (j - (size - 1) / 2) * 28,
})));

function Stack({ stage }) {
  const inside = stage === 2 || stage === 3;
  const zoom = stage === 1 || inside;
  const pair = stage <= 3 ? 0 : stage - 3;
  const end = stage === 6 ? 5 : 4;
  const overviewScale = end === 5 ? 1.28 : 1.6;
  const scale = zoom ? 1.85 : overviewScale;
  const centerX = zoom ? (nodes[0][0].x + nodes[1][0].x) / 2 : (nodes[0][0].x + nodes[end - 1][0].x) / 2;
  return (
    <svg className="layer-stack" viewBox="0 0 744 410" role="img" aria-label={titles[stage]}>
      <g className="stack-camera" style={{ transform:  `translate(${372 - centerX * scale}px, ${205 - 127 * scale}px) scale(${scale})` }}>
        {nodes.slice(1, end).map((column, k) => {
          const active = stage !== 6 && k === pair;
          const trained = k < (stage === 6 ? 3 : pair);
          return <g key={k} stroke={active ? '#9c6330' : trained ? '#378276' : '#bcc7d2'} opacity={inside && !active ? 0 : zoom && !active ? .1 : 1}>
            {column.flatMap((to, j) => nodes[k].map((from, i) =>
              <line key={j + '-' + i} x1={from.x} y1={from.y} x2={to.x} y2={to.y} strokeWidth={active || trained ? 1.7 : 1} />))}
          </g>;
        })}
        {inside && <line className="reverse-signal" pathLength="1"
          x1={nodes[1][0].x} y1={nodes[1][0].y} x2={nodes[0][0].x} y2={nodes[0][0].y} />}
        {nodes.slice(0, end).map((column, k) => <g key={k} opacity={inside && k > 1 ? 0 : zoom && k > 1 ? .1 : 1}>
          {column.map(({ x,y }) => <circle key={y} cx={x} cy={y} r="8" stroke="#526474" fill={['#a5d7c9','#b0c8ef','#c6b7e4','#f2c98e','#eee'][k]} />)}
          <text x={column[0].x} y="224" textAnchor="middle">{names[k]}</text>
        </g>)}
        {stage < 6 && <rect x={nodes[pair][0].x - 21} y="30" width="168" height="182" rx="14" stroke="#a46e3e" strokeDasharray="5 4" fill="none" />}
      </g>
      {zoom && <g className="digit-comparison">
        <PixelTile rows={original} x={66} y={155} label="Input image" />
        {inside && <PixelTile rows={rebuilt} x={626} y={155} label="Reconstruction" />}
      </g>}
    </svg>
  );
}

const original = ['11110','00001','00001','01110','00001','00001','11110'];
const rebuilt = ['01110','00001','00001','01110','00001','00001','11110'];
function PixelTile({ rows, x, y, label }) {
  return <g transform={`translate(${x} ${y})`}>
    {rows.flatMap((row, j) => [...row].map((bit, i) =>
      <rect key={i + '-' + j} x={10*i} y={10*j} width="9" height="9" rx="1" fill={bit === '1' ? '#425966' : '#e9eeee'} />))}
    <text x="25" y="92" textAnchor="middle">{label}</text>
  </g>;
}

export default function LayerTraining({ stage }) {
  return <section className="deep-network-slide layer-training">
    <h2>{titles[stage]}</h2>
    <div className="layer-viewport">
      <Stack stage={stage} />
    </div>
    <div className="layer-caption" key={stage}>
      <p>{captions[stage]}</p>
    </div>
  </section>;
}
