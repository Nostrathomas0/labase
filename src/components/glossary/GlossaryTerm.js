// GlossaryTerm.js
// A tappable word in lesson text. Tapping shows its definition in a small card
// (a sheet at the bottom of the screen on phones). Verb terms link to the
// interactive verb chain on the glossary page.
import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import glossary from '../../data/glossary.json';

const BY_ID = Object.fromEntries(glossary.terms.map((t) => [t.id, t]));

const GlossaryTerm = ({ termId, children }) => {
  const term = BY_ID[termId];
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const close = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', close);
    document.addEventListener('touchstart', close);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('touchstart', close);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  if (!term) return <>{children}</>;

  return (
    <span className="glossary-term-wrap" ref={wrapRef}>
      <button
        type="button"
        className={`glossary-term${open ? ' open' : ''}`}
        aria-expanded={open}
        onClick={(e) => { e.stopPropagation(); setOpen(!open); }}
      >
        {children}
      </button>
      {open && (
        <span className="glossary-card" role="dialog" aria-label={term.term}>
          <span className="glossary-card-term">{term.term}</span>
          <span className="glossary-card-def">{term.definition}</span>
          {term.example && <span className="glossary-card-example">{term.example}</span>}
          <span className="glossary-card-links">
            {term.chain && (
              <Link to="/glossary#verb-chain" onClick={() => setOpen(false)}>See it in the verb chain</Link>
            )}
            <Link to={`/glossary#${term.id}`} onClick={() => setOpen(false)}>Glossary</Link>
          </span>
        </span>
      )}
    </span>
  );
};

export default GlossaryTerm;
