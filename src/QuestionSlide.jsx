import React from 'react';
import './question-slide.css';

function Teacher() {
  return (
    <svg className="classroom-teacher" viewBox="0 0 190 184" aria-hidden="true">
      <path className="teacher-line teacher-legs" d="M68 125l-6 43H50m34-43 9 43h13" />
      <path className="teacher-jacket" d="M54 80q22-10 42 3l7 52H50z" />
      <path className="teacher-collar" d="m67 79 11 16 11-15" />
      <path className="teacher-line teacher-resting-arm" d="m55 88-10 23 10 11" />
      <g className="teacher-point">
        <path className="teacher-line teacher-sleeve" d="m94 89 16 20 23-18" />
        <circle className="teacher-hand" cx="135" cy="89" r="5" />
        <path className="teacher-pointer" d="m136 88 52-36" />
      </g>
      <ellipse className="teacher-face" cx="76" cy="51" rx="25" ry="28" />
      <path className="teacher-hair" d="M51 49q-4-24 13-26 19-10 36 8l-2 16-9-13q-21 13-33 4z" />
      <path className="teacher-line" d="M57 47h13v10H58zm21 0h14l-1 10H79zm-8 3h8m-6 11-3 5h6m-4 3q6 5 12-1" />
      <circle cx="66" cy="52" r="1.7" />
      <circle cx="87" cy="52" r="1.7" />
    </svg>
  );
}

function NeuronStudent({ color, index }) {
  return (
    <svg
      className={`neuron-student neuron-${color}`}
      style={{ '--student-delay': `${index * 135}ms` }}
      viewBox="0 0 106 92"
      aria-hidden="true"
    >
      <g className="neuron-gesture">
        <path className="neuron-branches" d="m30 35-12-6-7-13m7 13-11 2m30-11-2-11m35 13 6-10m2 27 12-8 7 2m-7-2 6-9m-25 33 12 7m-50-6-13 8" />
        <path className="neuron-body" d="M26 48Q21 23 47 19q26-5 31 17 6 19-15 29-27 9-37-17z" />
        <ellipse className="neuron-eye" cx="44" cy="39" rx="6" ry="8" />
        <ellipse className="neuron-eye" cx="63" cy="39" rx="6" ry="8" />
        <path className="neuron-expression" d="M45 36h.1m19 0h.1M48 51q6 5 11-1" />
      </g>
      <path className="neuron-desk" d="M20 69h65m-58 0v16m51-16v16" />
    </svg>
  );
}

function Blackboard() {
  return (
    <div className="blackboard">
      <p className="board-prompt">Why did the toaster quit?</p>
      <ul className="board-answers">
        <li><span className="chalk-check" aria-label="Accepted" role="img" />“I was feeling burnt out.”</li>
        <li><span className="chalk-check" aria-label="Accepted" role="img" />“The bakery offered me more dough.”</li>
        <li className="board-more" aria-label="More possible answers">…</li>
      </ul>
    </div>
  );
}

export default function QuestionSlide({ revealed }) {
  return (
    <section className="question-slide" aria-label="The classroom">
      <div className="classroom">
        <Teacher />
        <Blackboard />
        <div className="neuron-students" role="img" aria-label="Three cartoon neuron students looking up at the chalkboard">
          <NeuronStudent color="mint" index={0} />
          <NeuronStudent color="blue" index={1} />
          <NeuronStudent color="lilac" index={2} />
        </div>
      </div>
      <h2 id="opening-question" aria-hidden={!revealed}>
        How can a model learn from answers we recognize as good?
      </h2>
    </section>
  );
}
