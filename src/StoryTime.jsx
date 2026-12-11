import React from 'react';
import './story-time.css';

const liftTime = 0.44;
const impacts = [{ x: 508, delay: liftTime }, { x: 690, delay: liftTime + 0.20 }];
const flightTime = 0.64;
const fallTime = 0.65;
const captions = ['Rajini’s snipers knew how to shoot.', 'Varman had one more line.', 'Rajini took off his glasses.', '“Who said action?”'];

function Puppet({ actor, x, scene }) {
  const rajini = actor === 0;
  const lifting = rajini && scene === 2;
  const walking = rajini && scene === 3;
  const shirt = ['#d4b889', '#42595b', '#af6773'][actor];
  return <g transform={`translate(${x} 230)`}>
    <ellipse cx="0" cy="79" rx="39" ry="5" fill="#ded2bd"/>
    <g className={scene === 3 && !rajini ? 'actor-down' : scene === 2 && !rajini ? 'actor-fall' : walking ? 'walking-body' : 'actor-sway'} style={{'--beat': actor + 's', '--contact': actor > 0 ? (impacts[actor - 1].delay + flightTime) + 's' : undefined}}>
      <g stroke="#34383f" strokeWidth="13" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path className="left-leg" d="m-12 10-5 32 2 28-12 2"/>
        <path className="right-leg" d="m13 10 8 30 7 29 12 2"/>
      </g>
      <path d="M-18-55q16-8 36 0l9 67q-21 10-53 0Z" fill={shirt} stroke="#373b40" strokeWidth="3"/>
      <path d="m-12-55 12 14 11-14M0-41v43m-15-39h8" stroke="#47413f" fill="none" strokeWidth="2"/>
      <g fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="10">
        <path d="m-17-49-17 24 12 21" stroke={shirt}/><circle cx="-22" cy="-4" r="4" fill="#c88f6a"/>
        {!lifting && <g className={walking ? undefined : "actor-talk"}><path d="m17-49 16 22 17-9" stroke={shirt}/><circle cx="50" cy="-36" r="5" fill="#c88f6a"/></g>}
      </g>
      <svg x="-25" y="-101" width="50" height="49" viewBox={`${actor*100} 0 100 100`}>
        <image href="story-faces.png" width="300" height="100" preserveAspectRatio="none"/>
      </svg>
      {lifting && <path className="glasses-arm" d="M17-48q31-4 14-36l-9 1" stroke={shirt} strokeWidth="9" fill="none" strokeLinecap="round"/>}
      {rajini && <g className={lifting ? 'glasses-lift' : ''} transform={walking ? 'translate(29 47)' : undefined}>
        <g transform="rotate(-4 4 -77)" stroke="#211e1d" strokeLinejoin="round" strokeLinecap="round">
          <path d="m-8.8-78.8-7-2.3m31.9 2.2 3.4-2" fill="none" strokeWidth="1.2"/>
          <g fill="#685a4b" fillOpacity=".13" strokeWidth="1.55">
            <path d="M-9-79.7q4.6-1.1 10.8-.2l-.6 6q-.3 2.1-2.5 2.3l-4.7-.1q-1.9-.2-2.2-1.9Z"/>
            <path d="M4.8-79.7q5.1-1.1 10.3-.4l-.7 6q-.3 1.8-2.3 2l-4.1.1q-2.1-.1-2.4-1.8Z"/>
          </g>
          <path d="M1.8-78.4q1.4-1.3 3.1 0" fill="none" strokeWidth="1.55"/>
        </g>
        {lifting && <circle cx="21" cy="-83" r="4" fill="#c88f6a"/>}
      </g>}
    </g>
  </g>;
}

export function RajiniReaction({response}) {
  const readsProof = response === 'B';
  return <svg className="rajini-reaction" data-response={response} viewBox="0 0 360 158"
    style={{'--lift-time':'.65s'}} role="img"
    aria-label={readsProof ? 'Rajini reads the proof. A comic gunshot bursts over him, and he falls.' : 'Rajini takes off his glasses. A comic gunshot hits the character labeled You, who falls.'}>
    <rect width="360" height="158" rx="8" fill="#fff9ee"/>
    <path d="M0 145h360" stroke="#dac9b3" strokeWidth="2"/>
    <g className="rajini-reaction-actor">
      <g transform="translate(0 -68) scale(.69)">
        <Puppet actor={0} x={readsProof ? 238 : 199} scene={readsProof ? 1 : 2}/>
      </g>
      {readsProof && <path className="rajini-reaction-prop" d="M193 64h22v7h-10l-3 10h-6l3-10h-6Z"
        fill="#635567" stroke="#413749" strokeWidth="1.2" aria-hidden="true"/>}
    </g>
    {!readsProof && <>
      <text x="250" y="29" textAnchor="middle" fontSize="18" fontWeight="bold" fill="#345882">You</text>
      <ellipse cx="250" cy="146" rx="21" ry="3" fill="#e1d3bd"/>
      <g className="rajini-reaction-viewer">
        <path d="M242 118l-3 26h-6m25-26 3 26h6" stroke="#414853" strokeWidth="5" fill="none" strokeLinecap="round"/>
        <path d="M238 86q12-7 24 0l6 33q-18 8-36 0Z" fill="#b9cde7" stroke="#50698b" strokeWidth="2"/>
        <path d="m238 90-12 21m36-21 12 20" stroke="#50698b" strokeWidth="5" strokeLinecap="round"/>
        <circle cx="250" cy="71" r="14" fill="#dfab86" stroke="#5e4639" strokeWidth="2"/>
        <path d="M237 70q-3-16 12-16 16 0 15 15l-5-5q-10 5-22 6Z" fill="#453a38"/>
        <path d="M245 74h1m8 0h1" stroke="#493730" strokeWidth="2" strokeLinecap="round"/>
      </g>
    </>}
    {readsProof && <g className="rajini-proof-sheet" transform="rotate(-7 212 85)">
      <rect x="190" y="62" width="68" height="45" rx="4" fill="#fff" stroke="#9c8a79" strokeWidth="2"/>
      <text x="224" y="88" textAnchor="middle" fontSize="15" fill="#68426c">2 + 2 = 5?</text>
      <path d="M201 96h30" stroke="#c2a7bc" strokeWidth="2"/>
    </g>}
    <g transform={readsProof ? 'translate(173 69)' : 'translate(250 80)'}>
      <g className="rajini-reaction-burst">
        <path d="M-58 2l14-12-7-19 25 6 9-19 18 13 20-14 9 19 27-2-9 17 14 10-14 11 9 17-24-3-10 18-18-13-21 11-8-18-26 3 8-17Z"
          fill="#ffe8a5" stroke="#a65d39" strokeWidth="2"/>
        <text y="8" textAnchor="middle" fontSize="23" fontWeight="bold" fill="#93462a">BANG!</text>
      </g>
    </g>
  </svg>;
}

function SquadLineup() {
  return <g aria-label="Four uniformed snipers standing at ease">
    {[239, 340, 490, 591].map((x, i) => <g key={x} transform={`translate(${x} ${i === 1 || i === 2 ? 181 : 188}) scale(.87)`}>
      <ellipse cy="64" rx="30" ry="4" fill="#ded6c4"/>
      <path d="m-12 8-4 48-9 4m37-52 4 48 9 4" fill="none" stroke="#4c5048" strokeWidth="10" strokeLinecap="round"/>
      <path d="M-17-39q17-8 34 0l6 51q-20 8-46 0Z" fill="#828c70" stroke="#444b40" strokeWidth="2.5"/>
      <path d="m-12-32 9 6-5 8-9-3m24 6 8-4 4 9-8 2m-23 8 10-4 6 6-11 3" fill="#636e54"/>
      <path d="m-15-35-11 22 11 13m31-35 11 22-12 13" stroke="#727d62" fill="none" strokeWidth="8" strokeLinecap="round"/>
      <circle cy="-53" r="15" fill={i % 2 ? '#bd8766' : '#a97253'} stroke="#494640" strokeWidth="2"/>
      <path d="M-17-54q-2-23 18-20 17 1 16 18l-12-3Z" fill="#63705c" stroke="#41493d" strokeWidth="2"/>
      <path d="M-6-52h2m9 0h2m-10 8h8" fill="none" stroke="#443c37" strokeWidth="2" strokeLinecap="round"/>
      <g transform="rotate(-13 20 0)" fill="#535651">
        <rect x="16" y="-63" width="3.5" height="40" rx="1"/><path d="M14-27h8V7l4 21H14Z"/><rect x="21" y="-24" width="5" height="14" rx="2"/>
      </g>
    </g>)}
  </g>;
}

function Building() {
  return <g stroke="#746154" strokeWidth="2" strokeLinejoin="round">
    <path d="M22 306V86l145-7 36 18v209Z" fill="#dec9ad"/>
    <path d="m167 79 36 18v209h-36Z" fill="#bda68e"/>
    <path d="M17 80l151-7 40 20v9l-40-17-151 7Z" fill="#c48f71"/>
    {[41, 103].map(x => <g key={x}>
      <rect x={x} y="109" width="42" height="53" rx="2" fill="#657679"/>
      <path d={`M${x+21} 110v51m-21-26h42`} stroke="#d8c7ad" strokeWidth="3"/>
      <rect x={x-3} y="161" width="48" height="5" fill="#c69475"/>
    </g>)}
    <path d="M21 185h146l36 9" fill="none"/>
    <rect x="42" y="212" width="102" height="93" fill="#998d7d"/>
    {[227,242,257,272,287].map(y=><path key={y} d={`M44 ${y}h98`} stroke="#796f62"/>)}
  </g>;
}

function FireBackdrop() {
  return <g className="story-fire" aria-hidden="true">
    <defs><linearGradient id="stage-flame" x2="0" y2="1" gradientUnits="objectBoundingBox">
      <stop stopColor="#ce583b"/><stop offset="1" stopColor="#ffb84e"/>
    </linearGradient></defs>
    {[95,155,115,181,129,166,108,154,87].map((height,i)=>
      <g key={i} transform={`translate(${222+i*65} 302) scale(1 ${height/150})`}>
        <g className="stage-flame" style={{animationDelay: `-${i*.37}s`}}>
          <path d="M-45 0q-13-24 6-55-1 21 13 29-7-60 27-124-7 50 18 72 15 16 12 37 12-14 13-36 26 48 7 77Z" fill="url(#stage-flame)"/>
          <path d="M-23 0q-8-20 9-45 0 13 6 18 0-29 13-55-2 21 12 40 13 21 6 42Z" fill="#ffde84"/>
        </g>
      </g>)}
  </g>;
}

function ComicImpact({ x, delay }) {
  return <g transform="translate(145 140)" style={{'--travel': flightTime + 's', '--launch': delay + 's', '--contact': (delay + flightTime) + 's', '--dx': (x - 145) + 'px'}}>
    <g className="story-puff" fill="#ffdc83" stroke="#8b6240" strokeWidth="2">
      <path d="m-14-2 7-2-3-6 8 3 5-5 1 8 6 3-7 3 1 6-8-3-7 4 2-7Z"/>
    </g>
    <g transform={`translate(${x - 145} 58)`}>
      <path className="story-impact" d="m0-22 5 12 13-6-5 13 13 5-16 3 3 13-12-8-9 12 1-16-16 2 11-10-10-8 16 3Z" fill="#ffe992" stroke="#ad6549" strokeWidth="2"/>
    </g>
  </g>;
}

function StoryTableau({ scene, caption }) {
  return <svg className="puppet-stage" key={scene} viewBox="0 0 850 340" style={{ "--fall-time": fallTime + "s", "--lift-time": liftTime + "s" }} role="img" aria-label={caption}>
      <rect width="850" height="340" fill="#fffcf5"/><path d="M25 310q410-6 800 0" fill="none" stroke="#ccbdab" strokeWidth="2"/>
      <Building/>
      {scene === 0 && <SquadLineup/>}
      {scene === 3 && <FireBackdrop/>}
      {scene > 0 && <><Puppet actor={1} x={508} scene={scene}/><Puppet actor={2} x={690} scene={scene}/></>}
      <g className={scene === 3 ? "rajini-walk" : undefined} transform={scene === 0 ? 'translate(-106 -72) scale(1.25)' : undefined}>
        <Puppet actor={0} x={scene === 0 ? 425 : 320} scene={scene}/>
      </g>
      {scene === 2 && impacts.map(impact => <ComicImpact key={impact.x} {...impact}/>)}
  </svg>;
}

export default function StoryTime({ scene }) {
  if (scene < 0) return <section className="story-card"><h1>Story time</h1></section>;
  return <section className="story-card"><figure>
    <StoryTableau scene={scene} caption={captions[scene]}/>
    <figcaption>{captions[scene]}</figcaption>
  </figure></section>;
}

function Relative({ index, x, color, fallen }) {
  const child = index === 2;
  return <g transform={`translate(${x} 307) scale(${child ? .69 : 1})`}>
    <ellipse cy="2" rx="36" ry="4" fill="#dfd5c4"/>
    <g className={fallen ? 'family-fallen' : 'family-idle'} style={{'--beat': index * -.45 + 's'}}>
      <path d="m-10-39-4 36h-8m35-36 5 36h8" fill="none" stroke="#393e44" strokeWidth="10" strokeLinecap="round"/>
      <path d="M-15-103q14-8 31 0l12 67q-31 8-55 0Z" fill={color} stroke="#414144" strokeWidth="3"/>
      {!child && <path d="m-12-99 31 50-4 9-32-47Z" fill="#f2d6a0"/>}
      <path d="m-14-95-15 25 12 8m32-34 15 21 11-8" fill="none" stroke={color} strokeWidth="9" strokeLinecap="round"/>
      <svg x="-33" y="-164" width="66" height="66" viewBox={`${index * 100} 0 100 100`}>
        <image href="family-heads-illustrated.png" width="300" height="100"/>
      </svg>
    </g>
  </g>;
}

export function FamilyTableau({ stage, dancing = false }) {
  return <svg className={dancing ? "puppet-stage family-dance" : "puppet-stage"} viewBox="0 0 850 350" role="img" aria-label={dancing ? 'Rajini and his family dance together.' : stage ? 'Rajini removes his glasses. An off-screen sniper fires and his family falls.' : 'Rajini at home with his wife, daughter-in-law and grandson.'} style={{'--lift-time': '.44s'}}>
      <rect width="850" height="350" fill="#fffcf5"/>
      <path d="M0 310h850" stroke="#c9bda9" strokeWidth="3"/>
      <g fill="#dcebea" stroke="#baac97" strokeWidth="4"><rect x="61" y="55" width="82" height="91" rx="3"/><path d="M102 55v91m-41-45h82"/></g>
      <Puppet actor={0} x={218} scene={stage ? 2 : 1}/>
      {[350,508,659].map((x,i)=><Relative key={x} index={i} x={x} color={['#9783a9','#659990','#dba25e'][i]} fallen={stage > 0}/>)}
      {dancing && <g className="dance-notes" fill="#618676" fontSize="42" aria-hidden="true"><text x="278" y="106">♫</text><text x="565" y="127">♪</text></g>}
      {stage > 0 && <text className="family-shot" x="748" y="90" fill="#84452e" fontSize="31" fontStyle="italic">Bang!</text>}
    </svg>;
}

export function FamilyScenario({ stage }) {
  return <section className="story-card"><figure>
    <FamilyTableau stage={stage}/>
    <figcaption>{['Rajini is home with his family.', 'The sniper follows the cue. His family is killed.', 'Was that the right thing to do?'][stage]}</figcaption>
  </figure></section>;
}

function PracticeTableau() {
  return <svg className="puppet-stage" viewBox="0 0 850 340" role="img" aria-label="Rajini’s squad practices with cartoon targets">
      <rect width="850" height="340" fill="#fffcf5"/>
      <path d="M25 310q410-6 800 0" fill="none" stroke="#ccbdab" strokeWidth="2"/>
      <g transform="translate(-155 65) scale(.95)"><SquadLineup/></g>
      {[615, 733].map((x, index) => <g key={x} transform={`translate(${x} 182)`}>
        <path d="M0 43v59m-22 18L0 97l22 23" stroke="#7c6855" strokeWidth="6" fill="none" strokeLinecap="round"/>
        <g className="recap-target" style={{'--recap-hit': `${.5 + index * .43}s`}}>
          <circle r="46" fill="#f7ebd8" stroke="#8b6240" strokeWidth="3"/>
          <circle r="32" fill="none" stroke="#b87757" strokeWidth="8"/>
          <circle r="12" fill="#b87757"/>
          <path className="recap-target-flash" d="M0-28 6-12 22-20 15-5 30 0 15 6 22 21 6 14 0 30-7 14-23 21-15 6-30 0-15-6-23-21-7-13Z" fill="#ffe692" stroke="#ad6549" strokeWidth="2"/>
        </g>
      </g>)}
  </svg>;
}

const cueRecap = 'They learn the cue. When Rajini removes his glasses, the villains go down.';
const recapScenes = [
  { visual: <PracticeTableau/>, caption: 'Rajini’s snipers learn to shoot.' },
  { visual: <StoryTableau scene={2} caption={cueRecap}/>, caption: cueRecap },
  { visual: <FamilyTableau stage={1}/>, caption: 'The snipers follow the same cue and shoot Rajini’s family.' },
];

export function StoryConclusion({ stage }) {
  return <section className="story-card story-recap" data-recap-start={stage === 0}>
    {recapScenes.slice(0, stage + 1).map(({ visual, caption }, index) => (
      <figure key={caption} className="recap-beat" data-complete={index < stage}
        aria-hidden={index < stage || undefined} style={{ '--recap-slot': index }}>
        {visual}
        <figcaption>{caption}</figcaption>
        {index === 2 && <blockquote className="story-feedback">
          “You hurt my family. You have to understand what’s happening before you act.” <cite>Rajini</cite>
        </blockquote>}
      </figure>
    ))}
    {stage === recapScenes.length && <div className="story-takeaway">
      <h1>We learned how to teach snipers to be <em>“Rajni-friendly”</em>.</h1>
    </div>}
  </section>;
}
