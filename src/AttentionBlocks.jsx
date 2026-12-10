import React from 'react';

const ink = '#444453';

function Tile({ y, color, label, textX = 0, height = 20 }) {
  return <g className={label === "Linear" ? "output-projection" : undefined}><rect x="-53" y={y} width="106" height={height} rx="5" fill={color} stroke={ink} strokeWidth="1.8" />
    <text x={textX} y={y + height / 2} dominantBaseline="central">{label}</text>
  </g>;
}

function Sublayer({ y, attention, withFace = false }) {
  return <g transform={`translate(0 ${y})`}>
    <path d="M0 68H61Q67 68 67 61V17Q67 10 60 10H54" className="tower-wire" markerEnd="url(#tower-tip)" />
    <Tile y={0} label="Add & Norm" textX={withFace ? 17 : 0} color="#faf2c7" />
    <Tile y={25} height={39} label={attention || "Feed forward"} textX={withFace ? 17 : 0} color={attention ? '#ffdfad' : '#bfe4ee'} />
  </g>;
}

function Face({ y }) {
  return <g transform={`translate(-36 ${y + 12}) scale(.68)`} stroke={ink} strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round">
    <ellipse cx="-21" cy="8" rx="15" ry="18" fill="white"/>
    <ellipse cx="17" cy="5" rx="18" ry="22" fill="white"/>
    <g className="attention-pupils" fill={ink}>
      <circle cx="-25" cy="9" r="6"/><circle cx="12" cy="7" r="7"/>
    </g>
    <path d="M-1 18q-3 8-9 12-2 6 7 7h10q8-2 4-8Z" fill="#f2ad87"/>
    <path d="M-23 44q23 4 46-3-5 22-22 22-16 0-24-19Z" fill="#633e51"/>
    <path d="M-7 58q8-9 19-3-9 9-19 3Z" stroke="none" fill="#f5a8ac"/>
  </g>;
}

function Tower({ withFace }) {
  const top = 147;
  return <g transform="translate(187 0)">
    <rect x="-71" y={top-6} width="145" height={290-top} rx="14" fill="#f6f5f4" stroke={ink} strokeWidth="2.5"/>
    <path d="M0 315V3" className="tower-wire" markerEnd="url(#tower-tip)"/>
    <Sublayer y={220} attention="Masked attention" />
    <Sublayer y={top} withFace={withFace} />
    {withFace && <Face y={top} />}
    <Tile y={312} label="Embedding" color="#f7d9df" />
    <path d="M-29 298H0" className="tower-wire"/>
    <circle cx="-38" cy="298" r="8" fill="#fff" stroke={ink}/>
    <path d="M-45 298q3-8 7 0t7 0" className="tower-wire"/>
    <circle cy="298" r="6" fill="#fff" stroke={ink}/><path d="M-3.5 298h7M0 294.5v7" className="tower-wire"/>
    <><Tile y={13} label="Softmax" color="#c7e4cd"/><Tile y={41} label="Linear" color="#dedcf0"/></>
    <text className="tower-name" y="354">Causal decoder</text>
  </g>;
}

export default function AttentionBlocks({ withFace = true, compact = false }) {
  return <svg className="attention-blocks" viewBox={compact ? '105 -4 168 366' : '0 -4 374 366'} role="img" aria-label="Decoder-only causal transformer stack with masked self-attention, residual connections, and an output projection.">
    <defs><marker id="tower-tip" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0l8 4-8 4z" fill={ink}/></marker></defs>
    <Tower withFace={withFace}/>
  </svg>;
}
