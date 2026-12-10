import React from 'react';

export function Thinker() {
  return <svg className="task-character" viewBox="0 0 160 130" role="img" aria-label="A reader tapping her chin" stroke="#433932" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
    <ellipse cx="78" cy="123" rx="57" ry="4" fill="#eee8de" stroke="none"/>
    <path d="M30 119q3-34 30-42l25-2q29 2 37 43Z" fill="#cb8960"/>
    <path d="M59 66v14q8 13 24 4l-2-20" fill="#bd7955"/>
    <path d="M47 35q3-24 31-24t28 35l6 10-8 3q-1 21-21 21-31-2-36-30Z" fill="#dca17c"/>
    <path d="M44 58q-12-6-9-18-12-6-6-17 2-10 16-9 4-14 18-9 14-8 23 0 19-4 23 13-3 12-21 11-13 9-22 5-1 17-12 17l-2 13Z" fill="#403331"/>
    <path d="M85 39q6-4 12-1m-9 27q6 2 10-2" fill="none"/><circle cx="95" cy="45" r="2"/>
    <g className="thinking-arm"><path d="M62 98q-8 25 12 19l21-35-9-6Z" fill="#dca17c"/><path d="M86 79q-3-8 0-13 3-2 4 6l7-10q4-3 4 2l-4 13q-2 7-7 8" fill="#dca17c"/></g>
  </svg>;
}

export function SpeakingRobot() {
  return <svg className="task-character" viewBox="0 0 160 130" role="img" aria-label="A talking desktop robot" stroke="#304849" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <ellipse cx="79" cy="123" rx="56" ry="4" fill="#e1ebe6" stroke="none"/>
    <path d="M54 116v-11h13v13m27-1v-12h13v12" fill="#8aa7a1"/><path d="M45 120q0-8 10-8h14v8Zm43 0v-8h13q11 0 12 8Z" fill="#435b59"/>
    <rect x="48" y="75" width="64" height="31" rx="10" fill="#95c3b5"/><path d="M53 84q-16 11-23-2m79 4q17 0 22-15" fill="none" strokeWidth="6"/>
    <g className="robot-talk"><path d="m84 27 8-15" fill="none"/><circle cx="94" cy="9" r="5" fill="#dfa360"/>
    <rect x="34" y="25" width="91" height="54" rx="14" fill="#c7e1d6"/><rect x="42" y="33" width="75" height="38" rx="9" fill="#354d50"/>
    <path d="M53 48q4-7 9-1m29 0q5-7 10 0" stroke="#d9f3dc" fill="none"/><ellipse className="robot-mouth" cx="77" cy="59" rx="8" ry="4" fill="#f2bf84" stroke="none"/></g>
  </svg>;
}
