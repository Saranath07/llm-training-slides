import React from 'react';

export default function CacheCartoon({ puzzled }) {
  const ink = '#38404e';
  return (
    <svg className="cache-cartoon" viewBox="0 0 158 76" role="img"
      aria-label={puzzled ? 'A puzzled processor raises an eyebrow beside its cache.' : 'A grinning processor catches a byte tossed by its nearby cache.'}>
      <g stroke={ink} strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
        <ellipse cx="44" cy="69" rx="31" ry="3" fill="#d7d9e3" stroke="none" />
        <path d="M32 56v10l-8 2m27-12 2 10 7 1" fill="none" />
        {[23, 35, 47, 59].map(x => <path key={x} d={`M${x} 15v7m0 31v7`} />)}
        {[28, 39, 50].map(y => <path key={y} d={`M12 ${y}h7m46 0h8`} />)}
        <rect x="18" y="20" width="48" height="36" rx="7" fill={puzzled ? '#cbbafb' : '#a9dfc7'} />
        <ellipse cx="32" cy="35" rx="6" ry="8" fill="white" />
        <ellipse cx="50" cy="35" rx="6" ry="8" fill="white" />
        <g fill={ink} stroke="none"><circle cx="35" cy="35" r="2.8" /><circle cx="53" cy="35" r="2.8" /></g>
        {puzzled ? <path d="m24 27 12-5m4 27q4-5 9-2" fill="none" /> : <path d="M36 46q6 12 15-1Z" fill="#ec9e97" />}
        <path d="m108 60-3 6-4 1m33-7 2 6 5 1" fill="none" />
        <rect x="100" y="32" width="45" height="28" rx="4" fill="#f6c780" />
        <path d="m100 32 7-8h44l-6 8m0 28 6-8V24" fill="#e8ac62" />
        <text x="122.5" y="50" textAnchor="middle" fill={ink} stroke="none" fontFamily="monospace" fontSize="11" fontWeight="bold">CACHE</text>
        {puzzled ?
          <text className="cache-question" x="77" y="27" fontSize="25" fontWeight="bold" stroke="none" fill="#7553a3">?</text> :
          <g className="cache-byte">
            <rect x="96" y="11" width="16" height="14" rx="4" fill="#ffe594" />
            <path d="M100 16v3m5-3v3" />
          </g>}
      </g>
    </svg>
  );
}
