import React from 'react';

// Fixed illustrative features of each prompt–reply pair. Hidden layers use tanh;
// the final unit is linear so the reward can be any real number.
const layers = [[52,101,150],[26,76,126,176],[52,101,150],[101]];
const columns = [14,147,280,395];
const weights = [
  [[.6,-.35,.72],[-.45,.85,.36],[.76,.26,-.62],[.37,-.56,.95]],
  [[.62,-.38,.75,.32],[-.45,.95,.29,.58],[.87,.16,-.79,.42]],
  [[.25,.82,-.46]],
];
function evaluate(matrices,input) {
  const activations=[input];
  matrices.forEach((matrix,l)=>{
    activations.push(matrix.map(row=>{
      const z=row.reduce((sum,w,i)=>sum+w*activations[l][i],0);
      return l===matrices.length-1 ? z : Math.tanh(z);
    }));
  });
  let delta=[1];
  const gradient=[];
  for(let l=matrices.length-1;l>=0;l--){
    gradient[l]=delta.map(d=>activations[l].map(a=>d*a));
    delta=activations[l].map((a,i)=>(1-a*a)*delta.reduce((sum,d,j)=>sum+d*matrices[l][j][i],0));
  }
  return {score:activations.at(-1)[0],gradient};
}
const inputs=[[1,.25,.5],[.25,1,.5]];
const [a,b]=inputs.map(x=>evaluate(weights,x));
const probability=1/(1+Math.exp(b.score-a.score));
const rate=.3;
const updated=weights.map((matrix,l)=>matrix.map((row,j)=>row.map((w,i)=>
  w-rate*(1-probability)*(b.gradient[l][j][i]-a.gradient[l][j][i]))));
export function scoreTrainedPair(features) {
  return evaluate(updated, features).score;
}
export const example={a:a.score,b:b.score,probability,loss:-Math.log(probability),rate,
  updatedA:evaluate(updated,inputs[0]).score,updatedB:evaluate(updated,inputs[1]).score};

const links=weights.flatMap((matrix,l)=>matrix.flatMap((row,j)=>row.map((w,i)=>{
  const start=[columns[l],layers[l][i]],end=[columns[l+1],layers[l+1][j]];
  // Spread the dials across each incoming fan so crossing edges remain readable.
  const t=.17+j*.16;
  return {start,end,l,w,next:updated[l][j][i],x:start[0]+t*(end[0]-start[0]),y:start[1]+t*(end[1]-start[1])};
})));

export default function DialNetwork({phase}) {
  const backward=phase==='backprop';
  return <svg viewBox="0 0 412 208" role="img" aria-label="Shared reward network. A small dial on each of its 27 connections shows the trainable weight.">
    {links.map(({start,end},k)=><line key={k} x1={start[0]} y1={start[1]} x2={end[0]} y2={end[1]} stroke="#9cb1a6" strokeWidth="1.45"/>)}
    {layers.map((layer,l)=>layer.map((y,i)=><circle key={l+'-'+i} cx={columns[l]} cy={y} r="7" fill="#cee5d8" stroke="#476c5d" strokeWidth="2"/>))}
    {['a','b','backprop','inference'].includes(phase) && <g key={phase} className="network-pulses">
      {links.map(({start,end,l},k)=><circle key={k} r="2.8" fill={backward?'#aa5637':'#307757'} style={{
        offsetPath:`path("M${(backward?end:start).join(' ')} L${(backward?start:end).join(' ')}")`,
        animationDelay:(backward?2-l:l)*(phase==='inference'?.2:.4)+'s'}}/>)}
    </g>}
    {links.map(({x,y,w,next},k)=>{
      const value=(phase==='updated' || phase==='inference')?next:w;
      return <g key={k} className="parameter-dial" transform={`translate(${x} ${y})`}>
        <title>Weight {k+1}: {value.toFixed(3)}</title>
        <circle r="5.5" fill="#fffaf0" stroke="#998567" strokeWidth="1"/>
        <g style={{transform:`rotate(${value*170}deg)`}}><path d="M0 0V-4.2" stroke="#8a4832" strokeWidth="1.5" strokeLinecap="round"/></g>
      </g>;
    })}
  </svg>;
}
