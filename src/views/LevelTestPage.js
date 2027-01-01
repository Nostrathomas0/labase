// LevelTestPage.js — /level-test
// Climbs the ladder 10 questions at a time (see utils/levelTest.js for the rules),
// then shows where the learner starts.
import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  GROUPS, GROUP_INFO, PER_GROUP, groupState, placement, questionsFor, saveResult,
} from '../utils/levelTest';
import Ladder from '../components/ladder/Ladder';
import '../styles/ladder.css';

export default function LevelTestPage() {
  const [stage, setStage] = useState('intro');   // intro | question | climb | result
  const [groupIdx, setGroupIdx] = useState(0);
  const [qIdx, setQIdx] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [picked, setPicked] = useState(null);
  const [result, setResult] = useState(null);

  const group = GROUPS[groupIdx];
  const info = GROUP_INFO[group];
  const questions = useMemo(() => questionsFor(group), [group]);
  const q = questions[qIdx];

  const finish = async (all) => {
    const r = placement(all);
    setResult(await saveResult(r));
    setStage('result');
  };

  const choose = (option) => {
    if (picked) return;
    setPicked(option);
    const all = [...answers, { group, topic: q.topic, id: q.id, correct: option === q.correctAnswer }];
    setAnswers(all);
    setTimeout(() => {
      setPicked(null);
      const s = groupState(all, group);
      if (!s.done) { setQIdx(qIdx + 1); return; }
      if (s.passed && groupIdx < GROUPS.length - 1) {
        setStage('climb');
        setTimeout(() => { setGroupIdx(groupIdx + 1); setQIdx(0); setStage('question'); }, 1300);
      } else {
        finish(all);
      }
    }, 450);
  };

  if (stage === 'intro') {
    return (
      <div className="lt">
        <h1>Find your rung</h1>
        <p className="lt-lead">
          Up to 40 questions, about 10 minutes. You start with Group 1 and climb a group each time
          you get 7 out of 10. The test stops as soon as it finds your level, so it’s often shorter.
        </p>
        <p className="lt-lead">Answer on instinct. If you don’t know, guess and move on.</p>
        <button type="button" className="btn-main" onClick={() => setStage('question')}>Start the test</button>
      </div>
    );
  }

  const meter = (
    <div className="lt-meter" aria-hidden="true">
      {GROUPS.map((g, i) => {
        const s = groupState(answers, g);
        const fill = i < groupIdx ? 1 : i === groupIdx ? s.asked / PER_GROUP : 0;
        return (
          <span key={g} style={{ '--c': GROUP_INFO[g].color }}>
            <i style={{ transform: `scaleX(${fill})` }} />
          </span>
        );
      })}
    </div>
  );

  if (stage === 'climb') {
    const s = groupState(answers, group);
    const next = GROUP_INFO[GROUPS[groupIdx + 1]];
    return (
      <div className="lt">
        {meter}
        <div className="lt-climb" style={{ '--c': next.color }}>
          <b>{info.name}: {s.right}/{s.asked}</b>
          Climbing to {next.name}…
        </div>
      </div>
    );
  }

  if (stage === 'result' && result) {
    const r = GROUP_INFO[result.group];
    return (
      <div className="lt lt-result" style={{ '--c': r.color }}>
        <h2>
          {result.top
            ? <>You climbed the whole ladder.</>
            : <>You start on <span className="big">{r.name}</span>, about {r.cefr}.</>}
        </h2>
        <p className="lt-lead">
          {result.top
            ? 'All four groups at 7/10 or better. Go straight to the harder pages (5 and up) of each Group 4 topic.'
            : <>Your first step: <b>{result.startTitle}</b>.</>}
        </p>
        <div className="lt-scores">
          {Object.entries(result.scores).map(([g, s]) => (
            <span key={g}>{GROUP_INFO[g].name}: {s.right}/{s.asked}</span>
          ))}
        </div>
        <div className="home-cta">
          <Link className="btn-main" to={`/${result.group}/${result.startTopic}`}>Start: {result.startTitle}</Link>
          <Link className="btn-soft" to="/">My ladder</Link>
        </div>
        <Ladder placement={result} compact />
      </div>
    );
  }

  return (
    <div className="lt" style={{ '--c': info.color }}>
      {meter}
      <div className="lt-where">{info.name} · question {qIdx + 1}</div>
      <div className="lt-card" key={q.id}>
        <p className="lt-q">{q.question.replace(/_{3,}/g, '_____')}</p>
        <div className="lt-opts">
          {q.options.map((o) => {
            const cls = picked
              ? o === q.correctAnswer ? 'lt-opt--right' : o === picked ? 'lt-opt--wrong' : ''
              : '';
            return (
              <button key={o} type="button" className={`lt-opt ${cls}`} onClick={() => choose(o)}>{o}</button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
