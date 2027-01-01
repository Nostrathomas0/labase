// levelTest.js — how the level test places a learner on the ladder.
//
// The test climbs: 10 questions from Group 1, then Group 2, and so on (40 at most).
//   - 7 or more right out of 10 → that rung is solid, go up to the next group.
//   - Fewer than 7 → the learner starts on this rung. The test stops here.
//   - A group stops early once 4 are wrong, since 7 can no longer be reached.
// The first step is the first topic (in book order) of that group with a missed question.
// Results are kept on the device and, when signed in, in Firestore (users/{uid}/placement/latest).

import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../firebaseInit';
import bank from '../data/placement/levelTest.json';
import ladder from '../data/placement/ladder.json';

export const GROUPS = ['G1', 'G2', 'G3', 'G4'];
export const PASS = 7;          // right answers out of 10 to climb past a group
export const PER_GROUP = bank.perGroup || 10;
const MAX_WRONG = PER_GROUP - PASS; // a 4th wrong answer ends the group

export const GROUP_INFO = {
  G1: { name: 'Group 1', cefr: 'A2', blurb: 'Nouns to Agreement', color: '#2E86AB' },
  G2: { name: 'Group 2', cefr: 'B1', blurb: 'Auxiliaries to Comparatives', color: '#E07A1F' },
  G3: { name: 'Group 3', cefr: 'B2', blurb: 'Future to Relative clauses', color: '#3B9C5A' },
  G4: { name: 'Group 4', cefr: 'C1', blurb: 'Participles to Emphasis', color: '#B23A6F' },
};

export const LADDER = ladder;
export const topicsOf = (group) => ladder.filter((t) => t.group === group);

const shuffle = (list) => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

// Questions of one group, with the options shuffled
export const questionsFor = (group) =>
  bank.questions.filter((q) => q.group === group).map((q) => ({ ...q, options: shuffle(q.options) }));

// Is this group finished? answers = [{ group, topic, correct }]
export function groupState(answers, group) {
  const mine = answers.filter((a) => a.group === group);
  const right = mine.filter((a) => a.correct).length;
  const wrong = mine.length - right;
  const done = mine.length >= PER_GROUP || wrong > MAX_WRONG;
  return { right, wrong, asked: mine.length, done, passed: done && right >= PASS };
}

// Turn the answers into a place on the ladder
export function placement(answers) {
  const scores = {};
  let group = null;
  for (const g of GROUPS) {
    const s = groupState(answers, g);
    if (!s.asked) break;
    scores[g] = { right: s.right, asked: s.asked };
    if (!s.passed) { group = g; break; }
  }
  const top = !group;                 // passed every group
  const g = group || 'G4';
  const missed = new Set(answers.filter((a) => a.group === g && !a.correct).map((a) => a.topic));
  const topics = topicsOf(g);
  const start = top ? topics[0] : (topics.find((t) => missed.has(t.slug)) || topics[0]);
  return {
    group: g,
    top,
    startTopic: start.slug,
    startTitle: start.title,
    cefr: GROUP_INFO[g].cefr,
    scores,
    answered: answers.length,
  };
}

const LOCAL = 'la_level_test';

export async function saveResult(result) {
  const data = { ...result, takenAt: new Date().toISOString() };
  try { localStorage.setItem(LOCAL, JSON.stringify(data)); } catch (_) {}
  const uid = auth?.currentUser?.uid;
  if (uid && db) {
    try {
      await setDoc(doc(db, 'users', uid, 'placement', 'latest'), { ...data, savedAt: serverTimestamp() });
    } catch (e) {
      console.warn('[levelTest] Result kept on this device only:', e.message);
    }
  }
  return data;
}

export async function loadResult() {
  let local = null;
  try { local = JSON.parse(localStorage.getItem(LOCAL) || 'null'); } catch (_) {}
  const uid = auth?.currentUser?.uid;
  if (uid && db) {
    try {
      const snap = await getDoc(doc(db, 'users', uid, 'placement', 'latest'));
      if (snap.exists()) {
        const remote = snap.data();
        if (!local || (remote.takenAt || '') >= (local.takenAt || '')) return remote;
      }
    } catch (_) { /* offline or not allowed: use the device copy */ }
  }
  return local;
}
