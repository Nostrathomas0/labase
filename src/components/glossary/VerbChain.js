// VerbChain.js
// Interactive verb chain: switch links on and off and see how each one sets
// the form of the next verb, plus the question and negative (the operator).
import React, { useState } from 'react';
import { buildChain, VERBS, SUBJECTS, MODALS } from './verbChainModel';

const ROLE_LABEL = {
  modal: 'modal',
  perfect: 'perfect: have',
  continuous: 'continuous: be',
  passive: 'passive: be',
  main: 'main verb',
};

const NEXT_RULE = {
  modal: 'next verb: V0',
  perfect: 'next verb: V3',
  continuous: 'next verb: Ving',
  passive: 'next verb: V3',
};

const VerbChain = () => {
  const [subject, setSubject] = useState('she');
  const [tense, setTense] = useState('present');
  const [modal, setModal] = useState('');
  const [perfect, setPerfect] = useState(false);
  const [continuous, setContinuous] = useState(false);
  const [passive, setPassive] = useState(false);
  const [verb, setVerb] = useState('write');

  const canPassive = VERBS[verb].transitive;
  const chain = buildChain({ subject, tense, modal, perfect, continuous, passive: passive && canPassive, verb });

  const toggle = (on, set, label) => (
    <button
      type="button"
      className={`chain-toggle${on ? ' on' : ''}`}
      aria-pressed={on}
      onClick={() => set(!on)}
    >
      {label}
    </button>
  );

  return (
    <section className="verb-chain" id="verb-chain" aria-label="Verb chain">
      <h2>The verb chain</h2>
      <p className="chain-intro">
        Every English verb form is one chain, always in this order. Each link decides the form of the next verb.
        Switch links on and off.
      </p>

      <div className="chain-controls">
        <label>
          Subject{' '}
          <select value={subject} onChange={(e) => setSubject(e.target.value)}>
            {Object.keys(SUBJECTS).map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </label>
        <label>
          Verb{' '}
          <select value={verb} onChange={(e) => setVerb(e.target.value)}>
            {Object.keys(VERBS).map((v) => <option key={v} value={v}>{v}</option>)}
          </select>
        </label>
        <label>
          Modal{' '}
          <select value={modal} onChange={(e) => setModal(e.target.value)}>
            <option value="">none</option>
            {MODALS.map((m) => <option key={m} value={m}>{m}</option>)}
          </select>
        </label>
        {!modal && (
          <span className="chain-tense">
            {toggle(tense === 'present', () => setTense('present'), 'present')}
            {toggle(tense === 'past', () => setTense('past'), 'past')}
          </span>
        )}
      </div>

      <div className="chain-controls">
        {toggle(perfect, setPerfect, 'perfect')}
        {toggle(continuous, setContinuous, 'continuous')}
        {canPassive
          ? toggle(passive, setPassive, 'passive')
          : <span className="chain-note">“{verb}” has no object, so no passive</span>}
      </div>

      <ol className="chain-links">
        <li className="chain-link subject">
          <span className="chain-word">{subject}</span>
          <span className="chain-role">subject</span>
        </li>
        {chain.words.map((w, i) => (
          <li key={`${w.role}-${i}`} className={`chain-link ${w.role}${i === 0 ? ' operator' : ''}`}>
            <span className="chain-word">{w.word}</span>
            <span className="chain-form">{w.form}</span>
            <span className="chain-role">{ROLE_LABEL[w.role]}</span>
            {NEXT_RULE[w.role] && <span className="chain-rule">{NEXT_RULE[w.role]} →</span>}
          </li>
        ))}
      </ol>

      <p className="chain-name">{chain.name}</p>
      <ul className="chain-sentences">
        <li><span>Statement</span> {chain.statement}</li>
        <li><span>Question</span> {chain.question}</li>
        <li><span>Negative</span> {chain.negative}</li>
      </ul>
      <p className="chain-operator">
        {chain.doSupport
          ? <>No auxiliary, so <strong>{chain.operator}</strong> steps in as the operator for questions and negatives.</>
          : <>Operator: <strong>{chain.operator}</strong>, the first auxiliary. It carries the tense, takes n’t and moves in front of the subject.</>}
      </p>
    </section>
  );
};

export default VerbChain;
