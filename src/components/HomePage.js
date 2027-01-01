// HomePage.js — the learner's ladder: where they are, what's next, how they're doing.
import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from './AuthContext';
import Ladder, { topicProgress } from './ladder/Ladder';
import { GROUP_INFO, loadResult } from '../utils/levelTest';
import '../styles/ladder.css';

const HomePage = ({ progressManager }) => {
  const { currentUser, signOut } = useAuth();
  const navigate = useNavigate();
  const [result, setResult] = useState(undefined); // undefined = still loading
  const [progress, setProgress] = useState(() => topicProgress(progressManager));

  useEffect(() => { loadResult().then((r) => setResult(r || null)); }, [currentUser]);

  // Saved page results arrive shortly after sign-in: refresh the ladder when they do
  useEffect(() => {
    let last = -1;
    const tick = () => {
      const n = progressManager?.pages?.size || 0;
      if (n !== last) { last = n; setProgress(topicProgress(progressManager)); }
    };
    tick();
    const id = setInterval(tick, 1500);
    return () => clearInterval(id);
  }, [progressManager]);

  const stats = progressManager?.getOverallStats?.() || {};
  const name = currentUser?.displayName?.split(' ')[0] || currentUser?.email?.split('@')[0] || 'there';
  const here = result ? GROUP_INFO[result.group] : null;

  return (
    <div className="home">
      <h1 className="home-hello">Hello, {name}</h1>
      <p className="home-sub">
        {result === undefined ? '…'
          : result
            ? <>You’re on <b>{here.name}</b> (about {here.cefr}). Next step: <b>{result.startTitle}</b>.</>
            : 'Take the level test and we’ll put you on the right rung.'}
      </p>

      <div className="home-cta">
        {result
          ? <Link className="btn-main" to={`/${result.group}/${result.startTopic}`}>Continue: {result.startTitle}</Link>
          : <Link className="btn-main" to="/level-test">Take the level test (10 min)</Link>}
        {result && <Link className="btn-soft" to="/level-test">Retake the test</Link>}
      </div>

      <div className="home-stats">
        <div className="home-stat"><b>{stats.totalTopicsCompleted || 0}</b><span>pages done</span></div>
        <div className="home-stat"><b>{stats.averageScore || 0}%</b><span>average score</span></div>
        <div className="home-stat"><b>{stats.streak || 0}</b><span>day streak</span></div>
      </div>

      <Ladder placement={result} progress={progress} />

      <div className="home-foot">
        <button
          type="button"
          onClick={async () => { await signOut(); navigate('/login', { replace: true }); }}
        >
          Sign out
        </button>
      </div>
    </div>
  );
};

export default HomePage;
