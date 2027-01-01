// Ladder.js — the home page ladder: 4 rungs (Groups 1–4, with their CEFR level),
// each rung's topics as steps. Progress comes from the lesson pages a learner has
// completed (ProgressManager); "You are here" comes from the level test.
import React from 'react';
import { Link } from 'react-router-dom';
import { GROUPS, GROUP_INFO, topicsOf } from '../../utils/levelTest';
import '../../styles/ladder.css';

// pages completed per topic, from ProgressManager's saved page results
export function topicProgress(progressManager) {
  const done = {};
  if (!progressManager?.pages) return done;
  progressManager.pages.forEach((p) => {
    if (!p?.completed) return;
    const key = `${p.level}/${p.topic}`;
    done[key] = (done[key] || 0) + 1;
  });
  return done;
}

export default function Ladder({ placement, progress = {}, compact = false }) {
  const here = placement?.group;

  return (
    <div className={`ladder ${compact ? 'ladder--compact' : ''}`} aria-label="Your grammar ladder">
      <div className="ladder-rail ladder-rail--left" aria-hidden="true" />
      <div className="ladder-rail ladder-rail--right" aria-hidden="true" />

      {[...GROUPS].reverse().map((g, i) => {
        const info = GROUP_INFO[g];
        const topics = topicsOf(g);
        const total = topics.reduce((s, t) => s + t.pages, 0);
        const doneAll = topics.reduce((s, t) => s + Math.min(t.pages, progress[`${g}/${t.progressTopic}`] || 0), 0);
        const isHere = here === g;
        const below = here && GROUPS.indexOf(g) < GROUPS.indexOf(here);

        return (
          <section
            key={g}
            className={`rung ${isHere ? 'rung--here' : ''} ${below ? 'rung--below' : ''}`}
            style={{ '--c': info.color, animationDelay: `${i * 90}ms` }}
          >
            <header className="rung-head">
              <Link to={`/${g}`} className="rung-title">{info.name}</Link>
              <span className="rung-cefr">about {info.cefr}</span>
              <span className="rung-count">{doneAll}/{total} pages</span>
              {isHere && <span className="rung-here">You are here</span>}
            </header>
            {!compact && <p className="rung-blurb">{info.blurb}</p>}

            <div className="rung-bar" aria-hidden="true">
              <div style={{ width: `${total ? (doneAll / total) * 100 : 0}%` }} />
            </div>

            <ol className="steps">
              {topics.map((t) => {
                const done = Math.min(t.pages, progress[`${g}/${t.progressTopic}`] || 0);
                const start = isHere && placement?.startTopic === t.slug;
                const full = done >= t.pages;
                return (
                  <li key={t.slug}>
                    <Link
                      to={`/${g}/${t.slug}`}
                      className={`step ${full ? 'step--done' : ''} ${start ? 'step--start' : ''}`}
                      title={`${t.title}: ${done} of ${t.pages} pages`}
                    >
                      <span className="step-fill" style={{ height: `${(done / t.pages) * 100}%` }} aria-hidden="true" />
                      <span className="step-name">{t.title}</span>
                      {start && <span className="step-flag">Start here</span>}
                    </Link>
                  </li>
                );
              })}
            </ol>
          </section>
        );
      })}
    </div>
  );
}
