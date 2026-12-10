import React from 'react';
import katex from 'katex';
import './ppo.css';
import ProjectedAscent from './ProjectedAscent.jsx';
import './cricket-batting.css';

function MathStep({ tex }) {
  return <span dangerouslySetInnerHTML={{ __html: katex.renderToString(tex) }} />;
}

const steps = [
  ['Start with the SFT model. Freeze a reference copy.', String.raw`p_{\rm ref}=p_{\rm SFT},\quad \theta_0=\theta_{\rm SFT}`],
  ['Snapshot the writer and sample replies.', String.raw`\theta^{(0)}=\theta_k,\quad y\sim p_{\theta_k}(\cdot\mid x)`],
  ['Estimate each token’s advantage from its return and critic.', String.raw`\hat A_t=G_t-V_{\rm old}(s_t)`],
  ['Compare the token’s current and snapshot probabilities.', String.raw`\rho_t^{(j)}=p_{\theta^{(j)}}(y_t\mid s_t)/p_{\theta_k}(y_t\mid s_t)`],
  ['Take gradient steps on shuffled minibatches for several epochs.', String.raw`\theta\gets\theta+\eta\nabla_\theta L_{\rm clip}`],
  ['Refresh the snapshot and collect the next batch.', String.raw`\theta_{k+1}\gets\theta,\quad k\gets k+1`],
];

const notes = [
  'Each point shows one token’s contribution for a given probability ratio and advantage.',
  'For this prefix, the snapshot gives the sampled token probability 0.20. Its ratio starts at 1.',
  'The return includes the judge’s final score and a per-token penalty for drift from the SFT reference. Suppose the token beats the critic’s prediction by 1.',
  'At probability 0.24, the ratio is 0.24 / 0.20 = 1.2. With advantage +1, the contribution reaches 1.2.',
  'At probability 0.28, the ratio reaches 1.4. The contribution stays at 1.2. Fit the critic to the sampled returns as well.',
  'The updated writer becomes the next snapshot. Its initial ratio is 1 again. The SFT reference stays fixed.',
];

const ratios = [0.6, 0.8, 1, 1.2, 1.4, 1.5];
const advantages = [-1, -0.5, 0, 0.5, 1];
function point(ratio, advantage) {
  const clipped = Math.min(1.2, Math.max(0.8, ratio));
  const height = Math.min(ratio * advantage, clipped * advantage);
  return [45 + (ratio - 0.6) * 240 + (advantage + 1) * 32,
    155 + (ratio - 0.6) * 28 - (advantage + 1) * 28 - height * 55];
}

function ClipExample({ stage }) {
  const ratio = [1, 1, 1, 1.2, 1.4, 1][stage];
  const [x, y] = point(ratio, 1);
  return <figure className="projection-example">
    <svg viewBox="0 0 370 308" role="img" aria-label="Clipped token objective surface for a clipping width of 0.2">
      <g fill="none" stroke="#8ba99b">
        {advantages.map(a => <polyline key={a} points={ratios.map(r => point(r,a)).join(' ')}/>)}
        {ratios.map(r => <polyline key={r} points={advantages.map(a => point(r,a)).join(' ')}/>)}
      </g>
      <text x="10" y="25">Token contribution</text>
      <text x="15" y="217">A = −1</text>
      <text x="51" y="72">A = +1</text>
      <text x="205" y="298">Probability ratio ρ</text>
      {ratios.slice(1,-1).map(r => {
        const [px, py] = point(r,-1);
        return <text key={r} x={px} y={py+17} textAnchor="middle" fontSize="11">{r}</text>;
      })}
      {stage >= 2 && <polyline points={ratios.map(r => point(r,1)).join(' ')} fill="none" stroke="#33785c" strokeWidth="3"/>}
      {stage >= 2 && <circle className="projection-moving-point" style={{transform:`translate(${x}px,${y}px)`}} r="6" fill="#a34f2e" stroke="white" strokeWidth="2"/>}
    </svg>
    <figcaption key={stage}>{notes[stage]}</figcaption>
  </figure>;
}

const objectiveBuilds = [
  ['What should the writer maximize?',
    String.raw`\max_\theta\;\mathbb E_{x,\,y\sim p_\theta(\cdot\mid x)}[r(x,y)]\quad\text{subject to }D(\theta)\le\delta`,
    'The previous batch showed how a reward weights a sampled reply’s log-likelihood. The training goal is the mean reward of fresh replies across prompts, within the SFT drift budget.'],
  ['What would projection cost for an LLM?',
    String.raw`\underset{u:\,D(u)\le\delta}{\arg\min}\;\|u-\tilde\theta\|_2^2`,
    'The sphere had a simple boundary. For an LLM, checking a candidate means estimating how its reply distribution differs from SFT across prompts. We can instead charge for that drift in the reward. Then, when reusing a batch, PPO limits the incentive to change token probabilities relative to the writer that sampled it.'],
  ['Charge for drift when scoring a reply',
    String.raw`R(x,y)=r(x,y)-\beta\log\!\frac{p_{\theta_k}(y\mid x)}{p_{\rm SFT}(y\mid x)}`,
    'Freeze a snapshot of the current writer and sample replies from it. The average log ratio estimates its KL to SFT. The penalty weight β sets the trade-off. A fixed β gives a soft budget.'],
  [null, String.raw`\begin{aligned}
    s_j&=(x,y_{<j}),\qquad m=|y|\\[1em]
    G_t&=r(x,y)-\beta\sum_{j=t}^{m}\log\frac{p_{\theta_k}(y_j\mid s_j)}{p_{\rm SFT}(y_j\mid s_j)}\\[1em]
    V_{\rm old}(s_t)&\approx\mathbb E_{p_{\theta_k}}[G_t\mid s_t]\\[1em]
    \hat A_t&=G_t-V_{\rm old}(s_t)\\[.5em]
    (G_t,V_{\rm old}(s_t))&=(3,2)\;\Longrightarrow\;\hat A_t=+1
    \end{aligned}`],
  ['How much more likely is the same token now?',
    String.raw`\rho_t^{(1)}=\frac{p_{\theta^{(1)}}(y_t\mid s_t)}{p_{\theta_k}(y_t\mid s_t)},\qquad \frac{0.24}{0.20}=1.2`,
    'We reuse tokens sampled by the snapshot. For a fixed prefix, weighting each sampled token by its new probability divided by its sampling probability gives the current token distribution in expectation.'],
  ['When should a token stop earning extra credit?',
    String.raw`c_t=\operatorname{clip}(\rho_t,1-\epsilon,1+\epsilon)`,
    'Weight the advantage by the ratio. For advantage +1, moving the ratio from 1 to 1.2 earns credit. Set ε to 0.2 and cap that credit when the ratio goes higher.'],
  ['Average the clipped contributions',
    String.raw`\max_\theta\; L_{\rm clip}(\theta)=\max_\theta\;\widehat{\mathbb E}_t[\min(\rho_t\hat A_t,c_t\hat A_t)]`,
    'Take the smaller contribution for each sampled token. Positive advantages flatten above the upper threshold. Negative advantages flatten below the lower threshold. Average over the batch and take gradient steps.'],
];

function UpdateObjective({stage}) {
  const [title, equation, explanation] = objectiveBuilds[stage];
  return <section className={`deep-network-slide projection-slide update-objective${stage === 0 ? ' centered-objective' : ''}`}>
    {title && <h2>From reward to a weight update</h2>}
    <div className="update-build" key={stage}>
      {title && <h3>{title}</h3>}
      <div className="projection-objective"><MathStep tex={equation}/></div>
      {explanation && <p>{explanation}</p>}
    </div>
  </section>;
}

export default function PpoSlides({stage}) {
  if (stage === 0) return <UpdateObjective stage={0}/>;
  if (stage <= 7) return <ProjectedAscent stage={stage-2}/>;
  const objectiveStage = stage-7;
  if (objectiveStage < objectiveBuilds.length) return <UpdateObjective stage={objectiveStage}/>;
  return <Algorithm stage={objectiveStage-objectiveBuilds.length}/>;
}

function Algorithm({stage}) {
  return <section className="deep-network-slide projection-slide">
    <h2>Algorithm</h2>
    <div className="projection-columns">
      <div className="projection-math">
        <div className="projection-objective"><MathStep tex={String.raw`\max_\theta L_{\rm clip}=\max_\theta\mathbb E_t[\min(\rho_t\hat A_t,c_t\hat A_t)]`}/></div>
        <div className="projection-batch"><MathStep tex={String.raw`c_t=\operatorname{clip}(\rho_t,1-\epsilon,1+\epsilon),\quad \epsilon=0.2`}/></div>
        <ol>{steps.slice(0,stage+1).map(([label,tex],i)=>
          <li key={label} aria-current={i===stage?'step':undefined}><span>{label}</span><MathStep tex={tex}/></li>)}</ol>
      </div>
      <ClipExample stage={stage}/>
    </div>
  </section>;
}

const sampleTokens = ['Near', 'the', 'CPU', '.'];

function SamplingDiagram() {
  const [frame, setFrame] = React.useState(0);
  const finished = frame === sampleTokens.length * 2;
  React.useEffect(() => {
    if (finished) return;
    const timer = setTimeout(() => setFrame(frame + 1), frame % 2 ? 1050 : 650);
    return () => clearTimeout(timer);
  }, [frame, finished]);
  const index = Math.min(Math.floor(frame / 2), sampleTokens.length - 1);
  const hasOutput = finished || frame % 2 === 1;
  const prefix = sampleTokens.slice(0, index).join(' ');
  return <div className="sampling-demo">
    <svg viewBox="0 0 740 175" role="img" aria-label={`Where is cache memory? Prefix: ${prefix}. Next token: ${hasOutput ? sampleTokens[index] : 'pending'}`}>
      <defs><marker id="sample-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill="#486e60"/></marker></defs>
      <g fill="none" stroke="#486e60" strokeWidth="2" markerEnd="url(#sample-arrow)">
        <path d="M254 77 H318"/><path d="M490 77 H562"/>
        <path d="M639 110 V148 H130 V112" opacity={hasOutput && index < 3 ? 1 : .2}/>
      </g>
      <g textAnchor="middle" fontSize="19">
        <rect x="8" y="40" width="245" height="70" rx="10" fill="#f4efe6"/>
        <text x="131" y="68">Where is cache memory?</text>
        <text key={prefix} x="131" y="96" fill="#32654f">{prefix}</text>
        <rect x="326" y="47" width="155" height="63" rx="9" fill="#dbe8df" stroke="#749181"/>
        <text x="403" y="84">Transformer</text>
        <text x="638" y="31" fontSize="15">Next token</text>
        <rect x="573" y="46" width="132" height="63" rx="9" fill="#e8eef6"/>
        <text key={frame} x="639" y="84" fill="#314e71">{hasOutput ? sampleTokens[index] : '…'}</text>
        <text x="385" y="171" fontSize="15">Append the token to the input</text>
      </g>
    </svg>
    <p className="sampling-result" style={{visibility:finished?'visible':'hidden'}}>In our projected-ascent example, we generated a whole batch for one weight update.</p>
  </div>;
}

const reuseWeights = [-2.8, -1.55, -.85, -.4];

function terrainReward(u, v, fresh) {
  const peak = fresh ? 8 : 9;
  const center = fresh ? reuseWeights[1] : 0;
  return peak - (u - center) ** 2 - v * v;
}

// View the landscape from the open side of a vertical cut through the update path.
function projectTerrain(u, v, height) {
  return [35 + (u + 3) * 103 - v * 27, 241 + 20 * v - height * 22];
}

function terrainPoint(u, v, fresh) {
  return projectTerrain(u, v, terrainReward(u, v, fresh));
}

const TerrainMesh = React.memo(function TerrainMesh({fresh}) {
  const left = -2.94, right = .36, back = -1.12;
  const center = fresh ? reuseWeights[1] : 0;
  const hue = fresh ? 211 : 159;
  const id = fresh ? 'fresh-landscape' : 'saved-landscape';
  const sample = (from,to,count,point) => Array.from({length:count+1}, (_,i) =>
    point(from+(to-from)*i/count).join(',')).join(' ');
  const front = sample(left,right,96,u=>terrainPoint(u,0,fresh));
  const floor = (u,v) => projectTerrain(u,v,-1.3);
  const strips = [];
  // Each strip follows the curved surface. Its lightness follows the surface normal.
  for (let i=0; i<120; i++) {
    const u = left+(right-left)*i/120;
    const next = u+(right-left)/120;
    const points = sample(back,0,20,v=>terrainPoint(u,v,fresh))+' '+
      sample(0,back,20,v=>terrainPoint(next,v,fresh));
    const slope = -2*(u-center);
    const light = 69 - 13*slope/Math.hypot(1,slope);
    strips.push(<polygon key={i} points={points} fill={`hsl(${hue} 29% ${light}%)`}
      stroke={`hsl(${hue} 29% ${light}%)`} strokeWidth=".65"/>);
  }
  const contours = [];
  for (let level=.25; level<11; level+=.5) {
    const radius = Math.sqrt(level);
    const points = sample(Math.PI,2*Math.PI,180,angle=>
      terrainPoint(center+radius*Math.cos(angle),radius*Math.sin(angle),fresh));
    contours.push(<polyline key={level} points={points}/>);
  }
  const perimeter = front+' '+sample(0,back,24,v=>terrainPoint(right,v,fresh))+' '+
    sample(right,left,96,u=>terrainPoint(u,back,fresh))+' '+sample(back,0,24,v=>terrainPoint(left,v,fresh));
  return <g>
    <defs>
      <clipPath id={id}><polygon points={perimeter}/></clipPath>
      <linearGradient id={id+'-face'} x1="0" y1="0" x2="0.8" y2="1" gradientUnits="objectBoundingBox">
        <stop stopColor={fresh?'#456981':'#446e60'}/><stop offset="1" stopColor={fresh?'#b4c6d1':'#b0c9bd'}/>
      </linearGradient>
      <filter id={id+'-shadow'} x="-30%" width="160%" y="-100%" height="300%"><feGaussianBlur stdDeviation="4"/></filter>
    </defs>
    <polygon points={[floor(left,0),floor(right,0),floor(right,back),floor(left,back)].join(' ')}
      transform="translate(1 5)" fill="#45574e" opacity=".2" filter={`url(#${id}-shadow)`}/>
    <polygon points={front+' '+floor(right,0)+' '+floor(left,0)} fill={`url(#${id}-face)`}/>
    {strips}
    <g clipPath={`url(#${id})`} fill="none" stroke="white" opacity=".68" strokeWidth=".8">{contours}</g>
    <polygon points={sample(0,back,24,v=>terrainPoint(right,v,fresh))+' '+floor(right,back)+' '+floor(right,0)}
      fill={fresh?'#65869c':'#668d7b'}/>
    <polyline points={front} stroke="#344d45" strokeWidth="1.2" fill="none"/>
  </g>;
});

function RewardSurface({repeat}) {
  const [progress, setProgress] = React.useState(repeat ? 1 : 0);
  const current = React.useRef(progress);
  React.useEffect(() => {
    const from = current.current;
    const to = repeat ? 3 : 1;
    const start = performance.now();
    const duration = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : Math.abs(to-from)*1050;
    let frame;
    function advance(now) {
      const fraction = duration ? Math.min(1, (now-start)/duration) : 1;
      current.current = from + (to-from)*fraction;
      setProgress(current.current);
      if (fraction < 1) frame = requestAnimationFrame(advance);
    }
    frame = requestAnimationFrame(advance);
    return () => cancelAnimationFrame(frame);
  }, [repeat]);
  const step = Math.min(2, Math.floor(progress));
  const weight = reuseWeights[step] + (reuseWeights[step+1]-reuseWeights[step])*(progress-step);
  return <figure className="paired-reward-demo">
    <div className="reward-panels">{[false,true].map(fresh => {
      const label = fresh ? 'Expected reward on fresh replies' : 'Objective on the saved batch';
      const [cx,cy] = terrainPoint(weight,0,fresh);
      const trail = Array.from({length:65}, (_,i) =>
        terrainPoint(reuseWeights[0]+(weight-reuseWeights[0])*i/64,0,fresh).join(',')).join(' ');
      return <div key={label}>
        <h3>{label}</h3>
        <svg viewBox="12 18 423 266" role="img" aria-label={label + ' at the same sequence of model weights'}>
          <TerrainMesh fresh={fresh}/>
          <polyline points={trail} fill="none" stroke="white" strokeWidth="5.4"/>
          <polyline points={trail} fill="none" stroke="#963f1d" strokeWidth="3.4"/>
          {reuseWeights.slice(0,Math.floor(progress)+1).map(u => {
            const [x,y] = terrainPoint(u,0,fresh);
            return <circle key={u} cx={x} cy={y} r="3.4" fill="white" stroke="#963f1d" strokeWidth="1.7"/>;
          })}
          <circle cx={cx} cy={cy} r="5.8" fill="#a4512c" stroke="white" strokeWidth="1.8"/>
        </svg>
        <output>{fresh ? 'Expected reward' : 'Batch objective'} {terrainReward(weight,0,fresh).toFixed(2)}</output>
      </div>;
    })}</div>
    <figcaption>Update {Math.ceil(progress)} · Same model weights on both surfaces · Illustrative objectives</figcaption>
  </figure>;
}

function SavedBatchUpdates() {
  return <svg className="saved-batch-updates" viewBox="0 0 740 218" role="img"
    aria-label="One saved batch of prompts, replies and rewards feeds three successive model updates.">
    <g textAnchor="middle">
      <rect x="212" y="10" width="316" height="58" rx="9" fill="#e7f1ea" stroke="#749181"/>
      <text x="370" y="33" fontSize="19">Saved batch Bₖ</text>
      <text x="370" y="55" fontSize="15">prompts · sampled replies · rewards</text>
      <text x="70" y="180" fontSize="25">θₖ</text>
      {[1,2,3].map((step,i)=>{
        const x = 170 + 200*i;
        return <g key={step} className="batch-update-pass" style={{animationDelay:(.7+i*1.1)+'s'}}>
          <path d={`M370 68 Q370 90 ${x} 124`} fill="none" stroke="#709883" strokeWidth="2"/>
          <path d={`M${x-4} 118 l4 8 6 -6`} fill="none" stroke="#709883" strokeWidth="2"/>
          <text x={x} y="150" fontSize="16">Update {step}</text>
          <path d={`M${x-68} 171 h136 m-8 -6 8 6 -8 6`} fill="none" stroke="#576d7a" strokeWidth="2"/>
          <rect x={x+75} y="154" width="50" height="38" rx="7" fill="#e7edf4"/>
          <text x={x+100} y="180" fontSize="24">θ<tspan dy="-8" fontSize="13">({step})</tspan></text>
        </g>;
      })}
    </g>
  </svg>;
}

const reuseBuilds = [
  ['Sampling a fresh batch is expensive',
    String.raw`y\sim p_{\theta_k}(\cdot\mid x),\qquad y_t\sim p_{\theta_k}(\cdot\mid x,y_{<t})`,
    'Each token depends on the tokens already generated.'],
  ['Could one batch support several weight updates?',
    String.raw`B_k=\{(x_i,y_i,R_i)\}_i,\qquad \theta_k\to\theta^{(1)}\to\theta^{(2)}\to\cdots`,
    'Keep the sampled tokens and their rewards. On each update, the model can score the saved token positions in parallel.'],
  ['What happens when we reuse the same batch?', null,
    'In this example, the first update goes uphill on both surfaces.'],
  ['What happens when we reuse the same batch?', null,
    'Further updates keep improving the saved-batch objective while expected reward on fresh replies falls.'],
  ['What did we want to optimize?',
    String.raw`\begin{gathered}
    \max_{\theta\in C} J(\theta),\qquad
    J(\theta)=\mathbb E_x\!\left[\mathbb E_{y\sim p_\theta(\cdot\mid x)}[r(x,y)]\right]\\[.65em]
    C=\left\{u:\underbrace{D(u)}_{\text{KL drift from SFT}}\le\delta\right\}
    \end{gathered}`,
    'The candidate model has weights θ. Our saved replies came from θₖ. How can we use them to estimate the candidate’s average reward?'],
  ['How much should each saved reply count?',
    String.raw`\begin{aligned}
    \mathbb E_{y\sim p_\theta(\cdot\mid x)}[r(x,y)]
    &=\sum_y p_\theta(y\mid x)\,r(x,y)\\[.65em]
    &=\sum_y \underbrace{p_{\theta_k}(y\mid x)}_{\text{sampling probability}}\,
    \underbrace{\frac{p_\theta(y\mid x)}{p_{\theta_k}(y\mid x)}}_{\text{importance weight}}\,r(x,y)
    \end{aligned}`,
    'Fix one prompt x. The sampling writer must give positive probability to every reply the candidate writer can generate. Multiply and divide by the probability that θₖ generates each reply. The two sampling probabilities cancel, so the average stays the same.'],
  ['How much should each saved reply count?',
    String.raw`\begin{aligned}
    \rho_\theta(x,y)&=\frac{p_\theta(y\mid x)}{p_{\theta_k}(y\mid x)}\\[1.5em]
    \mathbb E_{y\sim p_\theta(\cdot\mid x)}[r(x,y)]
    &=\mathbb E_{y\sim p_{\theta_k}(\cdot\mid x)}[\rho_\theta(x,y)\,r(x,y)]\\[1em]
    \widehat J(\theta)&=\frac{1}{N}\sum_{i=1}^{N}\rho_\theta(x_i,y_i)\,r(x_i,y_i)
    \end{aligned}`,
    'All ratios start at 1. For a fixed candidate writer, the weighted average estimates its expected reward.'],
];

const cricketAsset = `${import.meta.env.BASE_URL}kohli-cover-drive`;

function CricketBatch({ stage }) {
  const showLikelihoods = stage >= 2;
  const showWeights = stage === 3;

  return <section className="deep-network-slide projection-slide cricket-slide">
    <h2 key={showWeights ? 'weights' : 'kohli'}>{showWeights ? 'Importance sampling' : 'Virat Kohli'}</h2>
    <div className="cricket-layout">
      <figure className="cricket-pose">
        <picture>
          <source media="(prefers-reduced-motion: reduce)" srcSet={`${cricketAsset}.webp`} />
          <img src={`${cricketAsset}.gif`} width="520" height="520"
            alt="Cartoon of Virat Kohli with an oversized head and an exaggerated batting reaction" />
        </picture>
        {stage === 0 && <figcaption className="cricket-reaction">Behanch*d!</figcaption>}
      </figure>

      <div className="cricket-explanation">
        {stage >= 1 && <div className="cricket-reveal">
          <div className="cricket-stance">
            <h3>Old stance <MathStep tex={String.raw`\theta_k`} /></h3>
            <small>Illustrative probabilities</small>
          </div>
          <div className="cricket-probabilities">
            <span><strong>20%</strong> boundaries (+4)</span>
            <span><strong>80%</strong> dot balls (0)</span>
          </div>
          <div className="cricket-probability-bar" aria-hidden="true" />
        </div>}

        {showLikelihoods && <div className="cricket-reveal">
          <h3>Likelihoods for the 10 saved balls</h3>
          <table className="cricket-likelihoods">
            <thead>
              <tr>
                <th scope="col">Outcome</th>
                <th scope="col">Old <MathStep tex={String.raw`\theta_k`} /></th>
                <th scope="col">Updated <MathStep tex={String.raw`\theta`} /></th>
              </tr>
            </thead>
            <tbody>
              <tr><th scope="row">2 boundaries</th><td>20%</td><td>40%</td></tr>
              <tr><th scope="row">8 dot balls</th><td>80%</td><td>60%</td></tr>
            </tbody>
          </table>
        </div>}

        {showWeights && <div className="cricket-reveal">
          <h3>Reweight by updated ÷ old likelihood</h3>
          <div className="cricket-ratios">
            <span><MathStep tex={String.raw`40\%\div20\%=2`} /> per boundary</span>
            <span><MathStep tex={String.raw`60\%\div80\%=0.75`} /> per dot ball</span>
          </div>
          <p className="cricket-average">
            <MathStep tex={String.raw`\frac{2(2)(4)+8(0.75)(0)}{10}=1.6`} /> runs per ball
          </p>
        </div>}
      </div>
    </div>
  </section>;
}

export function BatchReuse({stage}) {
  if (stage >= 5 && stage <= 8) return <CricketBatch stage={stage - 5} />;
  const [title, equation, explanation] = reuseBuilds[stage > 8 ? stage - 4 : stage];
  const rewardBuild = stage === 2 || stage === 3;
  return <section className={`deep-network-slide projection-slide update-objective${stage === 4 ? ' batch-target' : ''}`}>
    <h2>{title}</h2>
    <div className="update-build" key={rewardBuild ? 'reward' : stage}>
      {stage === 1 && <SavedBatchUpdates/>}
      {rewardBuild && <RewardSurface repeat={stage === 3}/>}
      {equation && <div className="projection-objective"><MathStep tex={equation}/></div>}
      {stage === 0 ? <SamplingDiagram/> : <p>{explanation}</p>}
    </div>
  </section>;
}

const reuseSteps = [
  ['Sample and score N replies. Save each sampling probability.',
    String.raw`y_i\sim p_{\theta_k}(\cdot\mid x_i),\quad q_i=p_{\theta_k}(y_i\mid x_i),\quad R_i=r(x_i,y_i)`],
  ['Compute each saved reply’s weight.',
    String.raw`\rho_i(\theta)=p_\theta(y_i\mid x_i)/q_i`],
  ['Build the reward estimate from the batch.',
    String.raw`\widehat J(\theta)=\frac1N\sum_{i=1}^N\rho_i(\theta)R_i`],
  ['Take a projected step uphill.',
    String.raw`\theta\gets\Pi_C\!\left(\theta+\eta\nabla\widehat J(\theta)\right)`],
  ['Recompute the ratios and take another step on this batch.',
    String.raw`q_i,\ R_i\quad\text{stay fixed}`],
  ['Sample a fresh batch at the updated weights.',
    String.raw`\theta_k\gets\theta,\qquad y_i\sim p_{\theta_k}(\cdot\mid x_i)`],
];

function ReplyTrace({stage, bridge}) {
  const [trial, setTrial] = React.useState(.36);

  React.useEffect(() => {
    if (bridge !== 2) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setTrial(.72);
      return;
    }
    setTrial(.36);
    const first = window.setTimeout(() => setTrial(.432), 200);
    const second = window.setTimeout(() => setTrial(.72), 1450);
    return () => {
      window.clearTimeout(first);
      window.clearTimeout(second);
    };
  }, [bridge]);

  const probability = bridge === 3 ? .72 : bridge === 2 ? trial : stage < 3 ? .2 : stage === 3 ? .28 : .36;
  const sampling = stage === 5 ? probability : .2;
  const sampledProbability = bridge ? .36 : sampling;
  const format = value => Number(value.toFixed(3));
  const captions = [
    'Track one reply in the saved batch. Its reward is +5.',
    'At the sampling weights, the two bars coincide in length. The ratio is 1.',
    'This reply contributes its weight times +5 to the batch sum.',
    'After the first step, the current probability rises. The sampling probability stays fixed.',
    'A second step uses the same reply and the same denominator.',
    'The updated model now generates the next batch. Its probabilities become the new denominators.',
  ];
  const caption = bridge === 1
    ? 'After every gradient step, exact projection would solve a new constrained optimization over all of the LLM’s weights.'
    : bridge === 2
      ? 'With a fixed positive reward, the saved reply earns more credit as its ratio rises.'
      : captions[stage];
  return <figure className="projection-example reply-trace">
    <svg viewBox="0 0 390 235" role="img" aria-label="Sampling and current probabilities for one illustrative reply">
      <text x="20" y="25" fontSize="18">One reply · illustrative probabilities</text>
      {[[70,'At sampling',sampledProbability,'#77998b'],[132,'Current model',probability,'#a55e3a']].map(([y,label,p,color]) =>
        <g key={label}><text x="20" y={y-7}>{label}</text>
          <rect x="20" y={y} width="303" height="12" rx="4" fill="#e8eeeb"/>
          <rect className="reply-probability" x="20" y={y} width={303*p} height="12" rx="4" fill={color}/>
          <text x="335" y={y+12}>{format(100*p)}%</text>
        </g>)}
      {bridge === 3 && <g className="ppo-bar-threshold" transform={`translate(${20 + 303*.432} 0)`}>
        <path className="ppo-threshold" d="M0 123v27" />
        <text x="0" y="168" textAnchor="middle" fontSize="12">1 + ε = 1.2 at 43.2%</text>
      </g>}
      {stage>=1 && <text key={bridge === 2 ? trial : stage} className="reply-readout" x="20" y="194" fontSize="21">
        ρ = {bridge ? format(probability) : probability.toFixed(2)} / {sampledProbability.toFixed(2)} = {Number((probability/sampledProbability).toFixed(1))}
      </text>}
      {stage===2 && <text x="20" y="224" fontSize="17">Weighted reward = 1 × 5 = 5</text>}
    </svg>
    {bridge === 3 ? <PositiveClipCurve/> : <figcaption key={`${bridge}-${stage}`}>{caption}</figcaption>}
  </figure>;
}

function PositiveClipCurve() {
  return <div className="ppo-clip-curve">
    <p>Objective contribution for <MathStep tex={String.raw`\hat A_i=+1`}/></p>
    <svg viewBox="0 0 390 114" role="img" aria-label="With advantage plus one the clipped objective contribution rises to 1.2, then stays there even as the actual ratio rises to 2">
      <path d="M25 79H334M25 79V8" fill="none" stroke="#8ba099" />
      <path className="ppo-threshold" d="M107 79V8" strokeDasharray="4 4" />
      <path d="M55 59 107 50 315 14" fill="none" stroke="#a55e3a" strokeWidth="2" strokeDasharray="5 5" />
      <path className="projection-line" pathLength="1" d="M55 59 107 50H315" fill="none" stroke="#365f4d" strokeWidth="3" />
      <circle cx="107" cy="50" r="4" fill="#365f4d" />
      <text x="116" y="72">1 + ε = 1.2</text>
      <text x="310" y="42" textAnchor="end" fill="#365f4d">1.2 credit</text>
      <text x="55" y="101" textAnchor="middle">1</text>
      <text x="315" y="101" textAnchor="middle">2</text>
      <text x="345" y="101">ρ</text>
    </svg>
    <p className="ppo-negative-clip">
      For a negative advantage, the contribution flattens below <MathStep tex={String.raw`\rho_i=0.8`}/>.
    </p>
  </div>;
}

const clippedSteps = [
  ['Save each sampled token and its estimated advantage.',
    String.raw`s_t=(x,y_{<t}),\quad q_t=p_{\theta_k}(y_t\mid s_t),\quad \hat A_t=G_t-V_{\rm old}(s_t)`],
  ['Compute the ratio at the saved prefix.',
    String.raw`\rho_t=p_\theta(y_t\mid s_t)/q_t`],
  ['Compute a clipped copy of the ratio.',
    String.raw`c_t=\operatorname{clip}(\rho_t,1-\epsilon,1+\epsilon)`],
  ['Take a gradient step on the clipped objective.',
    String.raw`\theta\gets\theta+\eta\nabla_\theta L_{\rm clip}(\theta)`],
  ['Reuse the batch and fit the critic to sampled returns.',
    String.raw`q_t,\ \hat A_t\quad\text{stay fixed}`],
  reuseSteps[5],
];

function TokenBridge({returns}) {
  return <section className="deep-network-slide projection-slide update-objective">
    <h2>{returns ? 'Was this token better than expected?' : 'From a whole reply to one decision'}</h2>
    <div className="update-build">
      <p>{returns ? 'In InstructGPT, the judge scores the finished reply. Each sampled token also carries a drift adjustment relative to the frozen SFT writer.' : 'At each position t, the prefix sₜ contains the prompt and all earlier tokens. A whole-reply weight multiplies one ratio per token. Even modest changes can compound across a long reply.'}</p>
      <div className="projection-objective"><MathStep tex={returns
        ? String.raw`G_t=r(x,y)-\beta\sum_{j=t}^{m}\log\frac{p_{\rm old}(y_j\mid s_j)}{p_{\rm SFT}(y_j\mid s_j)},\qquad \hat A_t=G_t-V_{\rm old}(s_t)`
        : String.raw`\frac{p_\theta(y\mid x)}{p_{\rm old}(y\mid x)}=\prod_t\rho_t,\qquad \rho_t=\frac{p_\theta(y_t\mid s_t)}{p_{\rm old}(y_t\mid s_t)}`}/></div>
      <p>{returns ? 'In this undiscounted example, Gₜ is the sampled return from this position. The critic predicts that return from the prefix. If it predicted 2 and the return was 7, the estimated advantage is +5.' : 'For PPO, keep each prefix from the sampling writer. At that prefix, compare the two writers on the token actually chosen. This gives a local surrogate for improving the policy.'}</p>
    </div>
  </section>;
}

function ClippingTrace({named}) {
  return <figure className="projection-example clipping-trace">
    <h3>One token, two possible advantages</h3>
    <p>The updated writer makes this token 40% more likely at its saved prefix.</p>
    <MathStep tex={String.raw`\rho_t=1.4,\quad\epsilon=0.2,\quad c_t=1.2`}/>
    <p>With advantage +5, extra credit stops at 6.</p>
    <MathStep tex={String.raw`\min(1.4\times5,\;1.2\times5)=6`}/>
    <p>With advantage −5, increasing the probability still costs the full amount.</p>
    <MathStep tex={String.raw`\min(1.4\times(-5),\;1.2\times(-5))=-7`}/>
    {named && <aside className="method-reveal"><strong>Proximal Policy Optimisation (PPO-Clip)</strong><span>Clipping limits credit against the batch snapshot. The separate SFT penalty discourages cumulative drift. Neither sets a hard drift bound.</span></aside>}
  </figure>;
}

export function ReuseAlgorithm({stage}) {
  if (stage === 9) return <section className="deep-network-slide projection-slide update-objective">
    <h2>What keeps the writer close to SFT?</h2>
    <div className="update-build">
      <p>The projection example gave the writer a hard drift budget. InstructGPT’s PPO training instead charges for drift in the reward.</p>
      <div className="projection-objective"><MathStep tex={String.raw`\max_\theta\; J(\theta)-\beta D(\theta)`}/></div>
      <p>J is the judge’s mean score. D is the mean KL divergence from the current writer to the frozen SFT writer. The weight β sets the price of drift. The sampling snapshot, by contrast, refreshes with each new batch.</p>
    </div>
  </section>;
  if (stage === 10 || stage === 11) return <TokenBridge returns={stage === 11}/>;
  const clipped = stage >= 12;
  const bridge = stage >= 6 && stage <= 8 ? stage - 5 : 0;
  const showPpo = bridge === 3;
  const rows = clipped ? clippedSteps : reuseSteps.slice(0,stage+1);
  const title = [
    clipped ? 'The clipped token update' : 'A projected update using whole replies',
    <>What does <MathStep tex={String.raw`\Pi_C`}/> do?</>,
    'What if we skip projection?',
    'Proximal Policy Optimization (PPO)',
  ][bridge];
  return <section className="deep-network-slide projection-slide" data-ppo-bridge={bridge || undefined}>
    <h2 key={bridge}>{title}</h2>
    <div className="projection-columns"><div className="projection-math">
      <div className="projection-objective"><MathStep tex={clipped
        ? String.raw`L_{\rm clip}(\theta)=\widehat{\mathbb E}_t[\min(\rho_t\hat A_t,c_t\hat A_t)]`
        : showPpo ? String.raw`\max_\theta\;L_{\rm clip}(\theta),\qquad \theta\gets\theta_k`
        : bridge === 2 ? String.raw`\max_\theta\;\widehat J(\theta),\qquad \theta\gets\theta_k`
        : String.raw`\max_{\theta\in C}\widehat J(\theta),\qquad \theta\gets\theta_k`}/></div>
      <ol>{rows.map(([label,tex],i) => {
        const batchObjective = showPpo && i === 2;
        const update = bridge >= 2 && i === 3;
        const focused = i === (showPpo ? 2 : bridge ? 3 : stage);
        return <li key={i} className={(clipped && (i === 2 || i === 3)) || (showPpo && i === 3) ? 'clip-highlight' : undefined}
          aria-current={!clipped && focused ? 'step' : undefined}>
          <span>{batchObjective ? 'Clip each saved reply’s objective contribution.' : update ? 'Take a gradient step uphill.' : label}</span>
          {batchObjective ? <span className="ppo-bridge-math">
            <span className="ppo-advantage-definition">
              Estimated advantage <MathStep tex={String.raw`\hat A_i=r(x_i,y_i)-\widehat R_{\rm old}(x_i)`}/>
              <small><MathStep tex={String.raw`\widehat R_{\rm old}(x_i)`}/> is the critic’s predicted average reward under <MathStep tex={String.raw`\theta_k`}/>.</small>
            </span>
            <MathStep tex={String.raw`c_i=\operatorname{clip}(\rho_i,\underbrace{1-\epsilon,\,1+\epsilon}_{[0.8,\,1.2]\text{ when }\epsilon=0.2})`}/>
            <MathStep tex={String.raw`L_{\rm clip}(\theta)=\frac1N\sum_i\min(\rho_i\hat A_i,\;c_i\hat A_i)`}/>
          </span> : bridge && i === 3 ? <span className="ppo-update-crossfade">
            <span aria-hidden={update}><MathStep tex={tex}/></span>
            <span aria-hidden={!update}><MathStep tex={showPpo ? String.raw`\theta\gets\theta+\eta\nabla L_{\rm clip}(\theta)` : String.raw`\theta\gets\theta+\eta\nabla\widehat J(\theta)`}/></span>
          </span> : <MathStep tex={showPpo && i === 4 ? String.raw`q_i,\ \hat A_i\quad\text{stay fixed}` : tex}/>}
          {bridge === 1 && i === 3 && <div className="ppo-projection-region">
            <div>Closest feasible weights</div>
            <MathStep tex={String.raw`\Pi_C(v)\in\arg\min_{u\in C}\|u-v\|_2^2`}/>
            <div><MathStep tex={String.raw`C=\{u:D(u)\le\delta\}`}/> · KL drift from frozen SFT</div>
          </div>}
        </li>;
      })}</ol>
    </div>{clipped ? <ClippingTrace named={stage===13}/> : <ReplyTrace stage={Math.min(5,stage)} bridge={bridge}/>}</div>
  </section>;
}
