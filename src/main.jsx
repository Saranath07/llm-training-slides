import React, { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { createRoot } from 'react-dom/client';
import QuestionSlide from './QuestionSlide.jsx';
import LanguageBridge from './LanguageBridge.jsx';
import TrainingPrefix from './TrainingPrefix.jsx';
import FirstGuess from './FirstGuess.jsx';
import PretrainingStep from './PretrainingStep.jsx';
import LayerTraining from './LayerTraining.jsx';
import DeepNetworkSlide, { TrainingStory } from './DeepNetworkSlide.jsx';
import { FamilyScenario } from './StoryTime.jsx';
import { TeaVote, PreferenceSlide } from './TeaChat.jsx';
import SftLoss from './SftLoss.jsx';
import TaskPairs from './TaskPairs.jsx';
import StoryTime from './StoryTime.jsx';
import TeaChat, { TeaPretraining } from './TeaChat.jsx';
import TrainingFinale, { finaleHashes } from './TrainingFinale.jsx';
import './style.css';

const networkLayers = [6, 9, 9, 6].map((count, layer) =>
  Array.from({ length: count }, (_, index) => ({
    x: 20 + layer * 108,
    y: 96 + (index - (count - 1) / 2) * 20,
  }))
);
const signalRoutes = [
  [1, 2, 4, 1],
  [3, 5, 3, 3],
  [4, 7, 6, 4],
].map(route => route.map((node, layer) => networkLayers[layer][node]));

function Network() {
  return (
    <svg
      className="network"
      viewBox="0 0 364 192"
      role="img"
      aria-label="A dense four-layer neural network with signals passing through it"
    >
      {networkLayers.slice(0, -1).map((layer, layerIndex) =>
        layer.map((from, fromIndex) =>
            networkLayers[layerIndex + 1].map((to, toIndex) => (
              <line
                key={`${layerIndex}-${fromIndex}-${toIndex}`}
                x1={from.x} y1={from.y} x2={to.x} y2={to.y}
                className="network-edge"
              />
            ))
        )
      )}
      {signalRoutes.map((route, index) => {
        const path = route.map(({ x, y }) => `${x} ${y}`).join(' L ');
        return (
          <g key={path} className={`signal-route route-${index + 1}`} aria-hidden="true">
            <polyline points={route.map(({ x, y }) => `${x},${y}`).join(' ')} />
            <circle className="network-pulse" r="4" style={{ offsetPath: `path('M ${path}')` }} />
          </g>
        );
      })}
      {networkLayers.map((layer, index) =>
        layer.map(({ x, y }) => (
          <circle
            key={`${x}-${y}`}
            className={`network-node network-layer-${index + 1}`}
            cx={x}
            cy={y}
            r="5.5"
          />
        ))
      )}
    </svg>
  );
}

function Encoder() {
  return (
    <svg className="model-face encoder" viewBox="0 0 120 120" aria-hidden="true">
      <path className="face-shell" d="M19 37Q15 16 40 17L84 20Q105 22 102 43L100 81Q99 103 77 104L37 102Q17 100 18 78Z" />
      <path className="face-detail" d="M31 38q9-9 18-4m21-3q13-8 23 4M60 57l-5 15 9 1m-20 13q12 8 23-1" />
      <ellipse className="eye-white" cx="40" cy="55" rx="12" ry="15" />
      <ellipse className="eye-white" cx="78" cy="52" rx="14" ry="17" />
      <g className="gaze encoder-gaze">
        <circle cx="39" cy="56" r="5.5" />
        <circle cx="77" cy="54" r="6.5" />
      </g>
      <path className="face-detail" d="M14 48l-6-4m5 19H5m10 13-5 4" />
    </svg>
  );
}

function Decoder() {
  return (
    <svg className="model-face decoder" viewBox="0 0 120 120" aria-hidden="true">
      <path className="face-shell" d="M29 26Q48 11 73 20Q103 27 105 55Q109 84 88 100Q72 111 43 101Q18 94 17 69Q15 42 29 26Z" />
      <path className="face-detail" d="M32 42q10-11 20-6m19-3q13-5 22 5M59 57l9 13-9 3" />
      <ellipse className="eye-white" cx="44" cy="56" rx="12" ry="14" />
      <ellipse className="eye-white" cx="82" cy="56" rx="11" ry="15" />
      <g className="gaze decoder-gaze">
        <circle cx="46" cy="57" r="5.5" />
        <circle cx="84" cy="57" r="5" />
      </g>
      <path className="decoder-smile" d="M44 81q17 6 35-4-3 19-19 18-11 0-16-14Z" />
      <path className="face-detail" d="m107 43 7-5m-2 17 7-1m-10 13 6 3" />
    </svg>
  );
}

function TokenScene() {
  return (
    <div className="token-scene">
      <p className="token-bubble token-input">
        <span>My</span>{' '}<span>toaster</span>{' '}<span>just handed me a…</span>
      </p>
      <Encoder />
      <Network />
      <Decoder />
      <p className="token-bubble token-output">…resignation letter.</p>
    </div>
  );
}

function OpeningSlide() {
  return (
    <section className="title-slide" aria-labelledby="talk-title">
      <h1 id="talk-title">The Next Token Plot Twist</h1>
      <p className="talk-subtitle">How language models learn from text, examples, and human feedback</p>
      <TokenScene />
      <p className="presenter">Saranath P</p>
    </section>
  );
}

function subscribeToSlide(onChange) {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
}

const steps = ['#slide-1', '#slide-2', '#slide-2-question', '#slide-3', '#slide-3-prompt', '#slide-3-a', '#slide-3-b', '#slide-4', '#slide-4-question', '#slide-5', '#slide-6', '#slide-8', '#slide-8-zoom', '#slide-8-reconstruct', '#slide-8-update', '#slide-8-second', '#slide-8-third', '#slide-8-initialize', '#slide-9', '#slide-9-pretrain', '#slide-9-task', '#slide-10', '#slide-11', '#slide-11-output', '#slide-11-loss', '#slide-11-backprop', '#slide-11-update', '#slide-12', '#slide-12-guess', '#slide-12-question', '#slide-13', '#slide-13-name', '#slide-14', '#slide-14-goal', '#slide-15', '#slide-16', '#slide-16-conversation', '#slide-16-glasses', '#slide-16-boom', '#slide-17', '#slide-17-glasses', '#slide-17-pairs', '#slide-17-translate', '#slide-17-sentiment', '#slide-17-train', '#slide-18', '#slide-18-feed', '#slide-18-score', '#slide-18-update', '#slide-19', '#slide-19-cue', '#slide-19-question', '#slide-20', '#slide-20-math', '#slide-20-summary', '#slide-21', '#slide-21-dataset', '#slide-21-question', ...finaleHashes];
const finaleStart = steps.length - finaleHashes.length;

function readSlide() {
  if (/^#slide-30-(why-ppo|penalty|advantage|ratio|clip|objective|algorithm|reveal|score|advantages|optimize|finish)$/.test(window.location.hash)) {
    return steps.indexOf('#slide-30-accepted');
  }
  if (/^#slide-26-(sequence|length|gradient|update|replies|finish)$/.test(window.location.hash)) {
    return steps.indexOf('#slide-26-drift-question');
  }
  if (window.location.hash === '#slide-31-new-writer') return steps.indexOf('#slide-31-row-weights');
  if (/^#slide-32-(prefixes|return|clipped|name)$/.test(window.location.hash)) return steps.indexOf('#slide-33');
  if (window.location.hash === '#slide-26-compare') return steps.indexOf('#slide-26-kl');
  if (/^#slide-(28|29)(-reveal|-finish)?$/.test(window.location.hash)) return steps.indexOf('#slide-30');
  const aliases = { '#slide-7': '#slide-8', '#slide-26-regularized': '#slide-26-constraint', '#slide-27': '#slide-26-constraint', '#slide-27-reveal': '#slide-26-constraint', '#slide-27-finish': '#slide-26-constraint', '#slide-10-a': '#slide-10', '#slide-13-target': '#slide-13', '#slide-13-input': '#slide-13' };
  return Math.max(0, steps.indexOf(aliases[window.location.hash] ?? window.location.hash));
}

function moveStep(direction) {
  const target = steps[readSlide() + direction];
  if (target) window.location.hash = target;
  return Boolean(target);
}

function SlideNavigation({step}) {
  const timer = useRef(null);
  const repeated = useRef(false);
  const [fullscreen, setFullscreen] = useState(Boolean(document.fullscreenElement));
  const [error, setError] = useState('');

  function stopHold() {
    clearTimeout(timer.current);
    timer.current = null;
  }

  function startHold(event, direction) {
    if (event.button !== 0 || !event.isPrimary) return;
    stopHold();
    repeated.current = false;
    event.currentTarget.setPointerCapture(event.pointerId);
    function advance() {
      repeated.current = true;
      if (moveStep(direction)) timer.current = setTimeout(advance, 170);
    }
    timer.current = setTimeout(advance, 380);
  }

  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
      setError('');
    } catch {
      setError('Fullscreen is unavailable in this window.');
    }
  }

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.altKey || event.ctrlKey || event.metaKey || event.defaultPrevented ||
          event.target.isContentEditable || event.target.closest?.('input, textarea, select')) return;
      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
        event.preventDefault();
        moveStep(event.key === 'ArrowRight' ? 1 : -1);
      } else if (event.key.toLowerCase() === 'f' && !event.repeat) {
        event.preventDefault();
        toggleFullscreen();
      }
    }
    const syncFullscreen = () => setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', syncFullscreen);
    window.addEventListener('blur', stopHold);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      stopHold();
      document.removeEventListener('fullscreenchange', syncFullscreen);
      window.removeEventListener('blur', stopHold);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const fullscreenLabel = fullscreen ? 'Exit fullscreen' : 'Enter fullscreen';
  return <nav className="slide-navigation" aria-label="Slides">
    {error && <small role="status">{error}</small>}
    <button type="button" onClick={toggleFullscreen} aria-label={fullscreenLabel}
      title={fullscreenLabel + ' (F)'} aria-keyshortcuts="F">⛶</button>
    {[-1, 1].map(direction => {
      const label = direction < 0 ? 'Previous step' : 'Next step';
      return <button type="button" key={direction} aria-label={label} title={label}
        disabled={!steps[step + direction]} onPointerDown={event => startHold(event, direction)}
        onPointerUp={stopHold} onPointerCancel={stopHold} onLostPointerCapture={stopHold}
        onClick={event => {
          if (!repeated.current || event.detail === 0) moveStep(direction);
          repeated.current = false;
        }}>{direction < 0 ? '←' : '→'}</button>;
    })}
  </nav>;
}

function Presentation() {
  const step = useSyncExternalStore(subscribeToSlide, readSlide);
  return (
    <main className="presentation">
      {step === 0 && <OpeningSlide />}
      {(step === 1 || step === 2) && <QuestionSlide revealed={step === 2} />}
      {step >= 3 && step <= 6 && <TeaChat stage={step - 3} />}
      {(step === 7 || step === 8) && <DeepNetworkSlide revealed={step === 8} />}
      {step >= 9 && step < 11 && <TrainingStory key={step} slide={step - 4} />}
      {step >= 11 && step < 18 && <LayerTraining stage={step - 11} />}
      {step >= 18 && step < 21 && <LanguageBridge stage={step - 18} />}
      {step === 21 && <TeaPretraining />}
      {step >= 22 && step < 27 && <PretrainingStep stage={step - 22} />}
      {step >= 27 && step < 30 && <FirstGuess stage={step - 27} />}
      {(step === 30 || step === 31) && <TrainingPrefix key={step} named={step === 31} />}
      {(step === 32 || step === 33) && <TeaChat stage={3} compareReplies highlightGoal={step === 33} />}
      {step >= 34 && step < 39 && <StoryTime scene={step - 35} />}
      {step >= 39 && step < 45 && <TaskPairs stage={step - 39} />}
      {step >= 45 && step < 49 && <SftLoss stage={step - 45} />}
      {step >= 49 && step < 52 && <FamilyScenario stage={step - 49} />}
      {step >= 52 && step < 55 && <TeaVote stage={step - 52} />}
      {step >= 55 && step < finaleStart && <PreferenceSlide stage={step - 55} />}
      {step >= finaleStart && <TrainingFinale index={step - finaleStart} />}
      <SlideNavigation step={step}/>
    </main>
  );
}

createRoot(document.getElementById('root')).render(<Presentation />);
