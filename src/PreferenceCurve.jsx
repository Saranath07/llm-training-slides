import React from 'react';

const plot = { left: 53, right: 398, top: 20, bottom: 168 };
const xMin = -3.25;
const xMax = 3.25;

function logistic(value) {
  return 1 / (1 + Math.exp(-value));
}

function xPosition(value) {
  return plot.left + ((value - xMin) / (xMax - xMin)) * (plot.right - plot.left);
}

function yPosition(value) {
  return plot.bottom - value * (plot.bottom - plot.top);
}

function curvePath() {
  return Array.from({ length: 131 }, (_, index) => {
    const value = xMin + (index / 130) * (xMax - xMin);
    return `${index === 0 ? 'M' : 'L'}${xPosition(value).toFixed(1)},${yPosition(logistic(value)).toFixed(1)}`;
  }).join(' ');
}

const curve = curvePath();
const xTicks = [-2, -1, 0, 1, 2];
const yTicks = [0, 0.5, 1];

export default function PreferenceCurve({ gap = 0.5, probability = logistic(gap) }) {
  const pointX = xPosition(gap);
  const pointY = yPosition(probability);

  return <svg
    viewBox="0 0 416 218"
    role="img"
    aria-labelledby="preference-curve-title preference-curve-description"
    style={{ display: 'block', width: '100%', height: 'auto' }}
  >
    <title id="preference-curve-title">Preference probability from score gap</title>
    <desc id="preference-curve-description">
      A logistic curve showing that the probability A is preferred rises as the score gap A minus B increases.
      The highlighted example has a score gap of {gap.toFixed(2)} and probability {probability.toFixed(2)}.
    </desc>

    <g fontFamily="inherit" fontSize="13" fill="#40584d">
      {yTicks.map((tick) => <g key={tick}>
        <line x1={plot.left} x2={plot.right} y1={yPosition(tick)} y2={yPosition(tick)}
          stroke={tick === 0.5 ? '#8ba99a' : '#d7e3dc'} strokeDasharray={tick === 0.5 ? '7 7' : undefined} />
        <text x={plot.left - 14} y={yPosition(tick) + 5} textAnchor="end">{tick.toFixed(1)}</text>
      </g>)}
      {xTicks.map((tick) => <g key={tick}>
        <line x1={xPosition(tick)} x2={xPosition(tick)} y1={plot.bottom} y2={plot.bottom + 8} stroke="#527265" />
        <text x={xPosition(tick)} y={plot.bottom + 21} textAnchor="middle">{tick}</text>
      </g>)}
    </g>

    <line x1={plot.left} x2={plot.right} y1={plot.bottom} y2={plot.bottom} stroke="#527265" strokeWidth="2" />
    <line x1={plot.left} x2={plot.left} y1={plot.top} y2={plot.bottom} stroke="#527265" strokeWidth="2" />
    <path d={curve} fill="none" stroke="#2f8065" strokeWidth="5" strokeLinecap="round" />

    <g stroke="#4b9a7b" strokeDasharray="5 6" strokeWidth="2">
      <line x1={pointX} x2={pointX} y1={pointY} y2={plot.bottom} />
      <line x1={plot.left} x2={pointX} y1={pointY} y2={pointY} />
    </g>
    <circle cx={pointX} cy={pointY} r="5" fill="#fff" stroke="#176246" strokeWidth="4" />
    <g fontFamily="inherit" fill="#245e4a">
      <text x={plot.right - 4} y={yPosition(0.5) - 10} textAnchor="end" fontSize="13">equal chances</text>
      <text x={Math.min(pointX + 16, plot.right - 106)} y={Math.max(pointY - 15, plot.top + 20)} fontSize="13" fontWeight="700">
        gap {gap.toFixed(2)} · P(A) {probability.toFixed(2)}
      </text>
      <text x={(plot.left + plot.right) / 2} y="211" textAnchor="middle" fontSize="14">score gap A−B</text>
      <text transform={`translate(15 ${(plot.top + plot.bottom) / 2}) rotate(-90)`} textAnchor="middle" fontSize="14">probability A preferred</text>
    </g>
  </svg>;
}
