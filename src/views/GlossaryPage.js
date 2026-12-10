// GlossaryPage.js
// /glossary: the interactive verb chain, then every glossary term (searchable).
// Links like /glossary#v3 scroll to that term; /glossary#verb-chain to the chain.
import React, { useEffect, useMemo, useState } from 'react';
import { useLocation, Link } from 'react-router-dom';
import glossary from '../data/glossary.json';
import VerbChain from '../components/glossary/VerbChain';

const GlossaryPage = () => {
  const [query, setQuery] = useState('');
  const { hash } = useLocation();

  useEffect(() => {
    if (!hash) return;
    const el = document.getElementById(decodeURIComponent(hash.slice(1)));
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      el.classList.add('glossary-flash');
      const t = setTimeout(() => el.classList.remove('glossary-flash'), 1600);
      return () => clearTimeout(t);
    }
    return undefined;
  }, [hash]);

  const terms = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...glossary.terms]
      .sort((a, b) => a.term.localeCompare(b.term))
      .filter((t) => !q || t.term.toLowerCase().includes(q)
        || (t.match || []).some((m) => m.toLowerCase().includes(q))
        || t.definition.toLowerCase().includes(q));
  }, [query]);

  return (
    <div className="glossary-page">
      <p className="glossary-back"><Link to="/">← Home</Link></p>
      <h1>Glossary</h1>
      <VerbChain />
      <section aria-label="Terms">
        <h2>Terms</h2>
        <input
          type="search"
          className="glossary-search"
          placeholder="Find a term"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <dl className="glossary-list">
          {terms.map((t) => (
            <div key={t.id} id={t.id} className="glossary-entry">
              <dt>{t.term}</dt>
              <dd>
                {t.definition}
                {t.example && <span className="glossary-card-example">{t.example}</span>}
                {t.chain && <a href="#verb-chain" className="glossary-chain-link">See it in the verb chain</a>}
              </dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
};

export default GlossaryPage;
