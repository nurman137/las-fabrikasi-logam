// Progres belajar disimpan di localStorage (tanpa login, tanpa server).
import { useSyncExternalStore } from "react";

const KEY = "lfl-progress-v1";
const empty = { xp: 0, visited: {}, cards: {}, quiz: {}, checks: {}, sim: { best: 0 }, awards: {} };

function load() {
  try {
    return { ...empty, ...JSON.parse(localStorage.getItem(KEY) || "{}") };
  } catch {
    return { ...empty };
  }
}

let state = typeof window === "undefined" ? { ...empty } : load();
const subs = new Set();
const toastSubs = new Set();

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* mode privat: abaikan */
  }
  subs.forEach((f) => f());
}

export function toast(msg, kind = "xp") {
  toastSubs.forEach((f) => f({ id: Math.random(), msg, kind }));
}
export function onToast(f) {
  toastSubs.add(f);
  return () => toastSubs.delete(f);
}

function addXp(n, why) {
  state = { ...state, xp: state.xp + n };
  toast(`+${n} XP · ${why}`);
}

export const progress = {
  get: () => state,
  subscribe(f) {
    subs.add(f);
    return () => subs.delete(f);
  },
  visit(id, title) {
    if (state.visited[id]) return;
    state = { ...state, visited: { ...state.visited, [id]: true } };
    addXp(10, title || "Bagian dibaca");
    save();
  },
  unlockCard(id, code) {
    if (state.cards[id]) return false;
    state = { ...state, cards: { ...state.cards, [id]: true } };
    state = { ...state, xp: state.xp + 5 };
    toast(`Kartu standar baru: ${code} (+5 XP)`, "std");
    save();
    return true;
  },
  quizResult(id, score, total) {
    const prev = state.quiz[id] || 0;
    if (score > prev) {
      const gain = (score - prev) * 10;
      state = { ...state, quiz: { ...state.quiz, [id]: score } };
      addXp(gain, `Kuis ${score}/${total}`);
      save();
    }
  },
  /** XP untuk latihan berulang, dibatasi `cap` total per kunci. */
  award(key, n, why, cap = 50) {
    const got = (state.awards || {})[key] || 0;
    if (got >= cap) return;
    const gain = Math.min(n, cap - got);
    state = { ...state, awards: { ...(state.awards || {}), [key]: got + gain } };
    addXp(gain, why);
    save();
  },
  check(id, val) {
    state = { ...state, checks: { ...state.checks, [id]: val } };
    save();
  },
  simScore(score) {
    if (score >= 85 && state.sim.best < 85) {
      state = { ...state, sim: { best: score } };
      addXp(30, "Manik las bagus di simulator");
      save();
    } else if (score > state.sim.best) {
      state = { ...state, sim: { best: score } };
      save();
    }
  },
  reset() {
    state = { ...empty };
    save();
  },
};

export function useProgress() {
  return useSyncExternalStore(progress.subscribe, progress.get, progress.get);
}

export const LEVELS = [
  { min: 0, name: "Helper", short: "H" },
  { min: 120, name: "Welder Muda", short: "W1" },
  { min: 260, name: "Welder", short: "W2" },
  { min: 400, name: "Inspector", short: "IN" },
];
export function levelOf(xp) {
  let cur = LEVELS[0];
  for (const l of LEVELS) if (xp >= l.min) cur = l;
  const idx = LEVELS.indexOf(cur);
  const next = LEVELS[idx + 1];
  return { ...cur, idx, next, pct: next ? (xp - cur.min) / (next.min - cur.min) : 1 };
}
