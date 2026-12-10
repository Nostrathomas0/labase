// glossaryLinker.js
// Finds glossary terms in lesson text. The first time a term appears on a page
// it becomes tappable; later mentions on the same page stay plain text.
import React from 'react';
import glossary from '../../data/glossary.json';
import GlossaryTerm from './GlossaryTerm';

export const TERMS = glossary.terms;
export const TERM_BY_ID = Object.fromEntries(TERMS.map((t) => [t.id, t]));

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Longest phrases first, so "past participle" wins over "participle"
const ENTRIES = TERMS
  .flatMap((t) => (t.match || [t.term]).map((m) => ({ id: t.id, text: m })))
  .sort((a, b) => b.text.length - a.text.length);

const LOOKUP = new Map(ENTRIES.map((e) => [e.text.toLowerCase(), e.id]));

// No lookbehind (older iPhones don't support it): capture the character before
const PATTERN = new RegExp(
  `(^|[^\\w-])(${ENTRIES.map((e) => escapeRe(e.text)).join('|')})(?![\\w-])`,
  'gi'
);

// Returns plain strings and <GlossaryTerm> elements.
// `seen` is a Set shared across one page, so each term links once per page.
export function linkGlossaryTerms(text, seen, keyPrefix = 'g') {
  if (typeof text !== 'string' || !text) return text;
  const parts = [];
  let last = 0;
  let match;
  PATTERN.lastIndex = 0;
  while ((match = PATTERN.exec(text)) !== null) {
    const word = match[2];
    const start = match.index + match[1].length;
    const id = LOOKUP.get(word.toLowerCase());
    if (!id || (seen && seen.has(id))) continue;
    if (seen) seen.add(id);
    if (start > last) parts.push(text.slice(last, start));
    parts.push(
      <GlossaryTerm key={`${keyPrefix}-${start}`} termId={id}>
        {word}
      </GlossaryTerm>
    );
    last = start + word.length;
  }
  if (parts.length === 0) return text;
  if (last < text.length) parts.push(text.slice(last));
  return parts;
}
