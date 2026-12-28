// verbChain.js
// Builds an English verb form from the chain:
//   modal -> have (perfect) -> be (continuous) -> be (passive) -> main verb
// Each link sets the form of the next one: modal -> V0, have -> V3,
// be (continuous) -> Ving, be (passive) -> V3. The first verb carries the
// tense (present or past) unless it's a modal.

export const VERBS = {
  work: { v0: 'work', s: 'works', v2: 'worked', v3: 'worked', ing: 'working', transitive: false },
  write: { v0: 'write', s: 'writes', v2: 'wrote', v3: 'written', ing: 'writing', transitive: true },
  repair: { v0: 'repair', s: 'repairs', v2: 'repaired', v3: 'repaired', ing: 'repairing', transitive: true },
  eat: { v0: 'eat', s: 'eats', v2: 'ate', v3: 'eaten', ing: 'eating', transitive: true },
  build: { v0: 'build', s: 'builds', v2: 'built', v3: 'built', ing: 'building', transitive: true },
  sing: { v0: 'sing', s: 'sings', v2: 'sang', v3: 'sung', ing: 'singing', transitive: true },
  go: { v0: 'go', s: 'goes', v2: 'went', v3: 'gone', ing: 'going', transitive: false },
};

const BE = { v0: 'be', v3: 'been', ing: 'being' };
const HAVE = { v0: 'have', v3: 'had', ing: 'having' };

export const SUBJECTS = {
  I: { person: 1, plural: false },
  you: { person: 2, plural: true },
  she: { person: 3, plural: false },
  they: { person: 3, plural: true },
};

export const MODALS = ['will', 'would', 'can', 'could', 'may', 'might', 'must', 'should'];

const finiteBe = (subject, tense) => {
  const s = SUBJECTS[subject];
  if (tense === 'past') return (s.person === 1 || (s.person === 3 && !s.plural)) ? 'was' : 'were';
  if (subject === 'I') return 'am';
  return (s.person === 3 && !s.plural) ? 'is' : 'are';
};
const finiteHave = (subject, tense) => {
  if (tense === 'past') return 'had';
  const s = SUBJECTS[subject];
  return (s.person === 3 && !s.plural) ? 'has' : 'have';
};
const finiteDo = (subject, tense) => {
  if (tense === 'past') return 'did';
  const s = SUBJECTS[subject];
  return (s.person === 3 && !s.plural) ? 'does' : 'do';
};

// What each link asks of the next verb
const NEXT_FORM = { modal: 'V0', perfect: 'V3', continuous: 'Ving', passive: 'V3' };

const formOf = (forms, label) => ({ V0: forms.v0, V3: forms.v3, Ving: forms.ing }[label]);

export function buildChain({ subject = 'she', tense = 'present', modal = '', perfect = false, continuous = false, passive = false, verb = 'work' }) {
  const main = VERBS[verb] || VERBS.work;
  const links = [];
  if (modal) links.push({ role: 'modal', lemma: modal, forms: null });
  if (perfect) links.push({ role: 'perfect', lemma: 'have', forms: HAVE });
  if (continuous) links.push({ role: 'continuous', lemma: 'be', forms: BE });
  if (passive) links.push({ role: 'passive', lemma: 'be', forms: BE });
  links.push({ role: 'main', lemma: main.v0, forms: main });

  const words = links.map((link, i) => {
    if (link.role === 'modal') return { ...link, word: link.lemma, form: 'no tense' };
    if (i === 0) {
      // The first verb carries the tense
      let word;
      if (link.lemma === 'be') word = finiteBe(subject, tense);
      else if (link.lemma === 'have') word = finiteHave(subject, tense);
      else if (tense === 'past') word = link.forms.v2;
      else word = (SUBJECTS[subject].person === 3 && !SUBJECTS[subject].plural) ? link.forms.s : link.forms.v0;
      return { ...link, word, form: tense === 'past' ? 'V2' : 'V1' };
    }
    const label = NEXT_FORM[links[i - 1].role];
    return { ...link, word: formOf(link.forms, label), form: label };
  });

  // Name of the form
  const parts = [];
  if (modal) parts.push('modal');
  else parts.push(tense);
  if (perfect) parts.push('perfect');
  if (continuous) parts.push('continuous');
  if (!perfect && !continuous) parts.push('simple');
  if (passive) parts.push('passive');
  const name = parts.join(' ');

  // Operator: the first auxiliary; with none, do steps in
  const hasAux = words.length > 1;
  const subjectWord = subject;
  const rest = words.slice(1).map((w) => w.word).join(' ');
  let question;
  let negative;
  let operator;
  if (hasAux) {
    operator = words[0].word;
    const neg = { will: "won't", can: "can't", am: 'am not', may: 'may not', shall: "shan't" }[operator] || `${operator}n't`;
    question = `${cap(operator)} ${subjectWord} ${rest}?`;
    negative = `${cap(subjectWord)} ${neg} ${rest}.`;
  } else {
    operator = finiteDo(subject, tense);
    question = `${cap(operator)} ${subjectWord} ${main.v0}?`;
    negative = `${cap(subjectWord)} ${operator}n't ${main.v0}.`;
  }

  const statement = `${cap(subjectWord)} ${words.map((w) => w.word).join(' ')}.`;
  return { words, name, statement, question, negative, operator, doSupport: !hasAux, passiveNeedsObject: passive && !main.transitive };
}

function cap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }

// ── Chunk conjugation ───────────────────────────────────────────────
// conjugate('be going to', { subject: 'He', contract: true }) -> "'s going to"
// Used by the conjugating Pop Box: the student drags a chunk ("be going to",
// "will", "have to"...) into a gap, and the gap shows the form that agrees
// with the subject in front of it.
const PERSON = { i: '1s', you: '2', he: '3s', she: '3s', it: '3s', we: 'p', they: 'p' };
const BE_FORMS = { present: { '1s': 'am', '2': 'are', '3s': 'is', p: 'are' }, past: { '1s': 'was', '2': 'were', '3s': 'was', p: 'were' } };
const SHORT = { am: "'m", is: "'s", are: "'re", will: "'ll", would: "'d", have: "'ve", has: "'s", had: "'d" };
const MODAL_PAST = { will: 'would', can: 'could', shall: 'should', may: 'might' };

// plural: true or false from the lesson wins; otherwise a noun ending in -s
// (not -ss, -us, -is) counts as plural: the kids, my parents
export const personOf = (subject = '', plural) => {
  const k = String(subject).trim().toLowerCase();
  if (PERSON[k]) return PERSON[k];
  if (typeof plural === 'boolean') return plural ? 'p' : '3s';
  return /[^su]s$/.test(k.split(/\s+/).pop() || '') && !/is$/.test(k) ? 'p' : '3s';
};
// Words that take a contraction in speech: I'm, she's, that'll, there's
const CONTRACTABLE = new Set([...Object.keys(PERSON), 'that', 'there', 'here', 'who', 'what']);
const isPronoun = (subject = '') => CONTRACTABLE.has(String(subject).trim().toLowerCase());

export function conjugate(lemma, { subject = '', tense = 'present', contract = false, plural } = {}) {
  const p = personOf(subject, plural);
  const past = tense === 'past';
  const words = String(lemma).trim().split(/\s+/);
  const head = words[0];
  const rest = words.slice(1).join(' ');
  let first;
  if (head === 'be') first = BE_FORMS[past ? 'past' : 'present'][p];
  else if (head === 'have' && rest === 'got to') first = past ? 'had' : (p === '3s' ? 'has' : 'have');
  else if (head === 'have' || head === 'need') {
    const base = head === 'have' ? { s: 'has', v2: 'had' } : { s: 'needs', v2: 'needed' };
    first = past ? base.v2 : (p === '3s' ? base.s : head);
  } else if (head === 'do') first = past ? 'did' : (p === '3s' ? 'does' : 'do');
  else if (head === 'get') first = past ? 'got' : (p === '3s' ? 'gets' : 'get');
  else if (MODALS.includes(head) || head === 'shall') first = past && MODAL_PAST[head] ? MODAL_PAST[head] : head;
  else first = head; // used to, ought to, had better: no change
  // Only pronouns contract (I'm, he's, they'll); a noun keeps the full form
  const contracts = !(head === 'have' && rest === 'to') && head !== 'need';
  if (contract && contracts && isPronoun(subject) && SHORT[first]) first = SHORT[first];
  return rest ? `${first} ${rest}` : first;
}

// The word just before the gap is the subject unless the row says otherwise
export const subjectBeforeGap = (header = '') => {
  const before = header.split('___')[0].trim().split(/\s+/);
  return before[before.length - 1] || '';
};
