// The pantry's rules: ten rounds, one clue each, twenty seconds a round. Pick
// exactly two ingredients from the tray — first tile, then second — and the
// pantry blends them, front of the first + tail of the second. Match the clue's
// invented thing and the dish is served; miss, and the pantry shows you what
// you actually cooked. Speed and streaks pay: a fast right answer is worth more
// than a slow one, and every right answer in a row adds a streak bonus.
import { shuffled } from './random.js';
import { ROUND_BANK, blendWords } from './words.js';

export const ROUNDS_PER_GAME = 10;
export const ROUND_SECONDS = 20;
export const TRAY_SIZE = 6;

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_FEEDBACK = 'feedback';
export const SCREEN_OVER = 'over';

export const EVENT_NONE = 0;
export const EVENT_PICK = 1;
export const EVENT_CORRECT = 2;
export const EVENT_WRONG = 4;
export const EVENT_TIMEOUT = 8;
export const EVENT_OVER = 16;

/** A chef's rank for a finished game, by final score. */
export function rankFor(score, correct) {
  if (correct === ROUNDS_PER_GAME) return 'Master of the Pantry';
  if (score >= 1400) return 'Head Chef of Blends';
  if (score >= 1100) return 'Sous-Chef of Syllables';
  if (score >= 800) return 'Line Cook of Letters';
  if (score >= 500) return 'Pantry Apprentice';
  return 'Taster-in-Training';
}

/** A fresh game: ten rounds dealt from the bank in the seeded order. */
export function createGame(random) {
  const picked = shuffled(ROUND_BANK, random).slice(0, ROUNDS_PER_GAME);
  const rounds = picked.map((round) => ({
    clue: round.clue,
    answer: round.answer,
    tray: shuffled([round.a, round.b, ...round.decoys], random),
    correctFirst: round.a,
    correctSecond: round.b,
  }));
  return {
    screen: SCREEN_TITLE,
    rounds,
    roundIndex: 0,
    score: 0,
    streak: 0,
    bestStreak: 0,
    correct: 0,
    picks: [],
    timeLeft: ROUND_SECONDS,
    feedback: null,
    lastGain: 0,
  };
}

export function currentRound(game) {
  return game.rounds[game.roundIndex];
}

/** Points for a right answer with `secondsLeft` on the clock and a streak of `streak`. */
export function pointsFor(secondsLeft, streak) {
  const speed = Math.round((secondsLeft / ROUND_SECONDS) * 50);
  const streakBonus = Math.min(50, Math.max(0, streak - 1) * 10);
  return 100 + speed + streakBonus;
}

/** Start (or restart) the game from the title screen. */
export function startGame(game) {
  game.screen = SCREEN_PLAY;
  game.roundIndex = 0;
  game.score = 0;
  game.streak = 0;
  game.bestStreak = 0;
  game.correct = 0;
  game.picks = [];
  game.timeLeft = ROUND_SECONDS;
  game.feedback = null;
  game.lastGain = 0;
  return EVENT_NONE;
}

/**
 * Pick a tile from the tray (index 0..5). The first pick is held; the second
 * pick blends the pair and scores the round at once. Returns an event mask.
 */
export function pickTile(game, index) {
  if (game.screen !== SCREEN_PLAY) return EVENT_NONE;
  const tray = currentRound(game).tray;
  if (index < 0 || index >= tray.length) return EVENT_NONE;
  if (game.picks.includes(index)) return EVENT_NONE;
  game.picks.push(index);
  if (game.picks.length < 2) return EVENT_PICK;
  return serveDish(game);
}

/** Blend the two picked tiles and score the round. The dish is served, right or wrong. */
export function serveDish(game) {
  const round = currentRound(game);
  const first = round.tray[game.picks[0]];
  const second = round.tray[game.picks[1]];
  const dish = blendWords(first, second);
  const right = dish === round.answer;
  if (right) {
    game.correct += 1;
    game.streak += 1;
    game.bestStreak = Math.max(game.bestStreak, game.streak);
    game.lastGain = pointsFor(game.timeLeft, game.streak);
    game.score += game.lastGain;
    game.feedback = {
      right: true,
      dish,
      answer: round.answer,
      message: `Served! ${dish.toUpperCase()} — exactly what the clue ordered.`,
      gain: game.lastGain,
    };
    game.screen = SCREEN_FEEDBACK;
    return EVENT_CORRECT;
  }
  game.streak = 0;
  game.lastGain = 0;
  game.feedback = {
    right: false,
    dish,
    answer: round.answer,
    message: `You cooked ${dish.toUpperCase()} — tasty, but not what the clue ordered.`,
    gain: 0,
  };
  game.screen = SCREEN_FEEDBACK;
  return EVENT_WRONG;
}

/** The clock ran out: no dish, the answer is revealed, the streak breaks. */
export function timeOut(game) {
  if (game.screen !== SCREEN_PLAY) return EVENT_NONE;
  const round = currentRound(game);
  game.streak = 0;
  game.lastGain = 0;
  game.feedback = {
    right: false,
    dish: null,
    answer: round.answer,
    message: `Time's up! The dish was ${round.answer.toUpperCase()}.`,
    gain: 0,
  };
  game.screen = SCREEN_FEEDBACK;
  return EVENT_TIMEOUT;
}

/** Move on from the feedback to the next round, or to the end screen. */
export function nextRound(game) {
  if (game.screen !== SCREEN_FEEDBACK) return EVENT_NONE;
  game.picks = [];
  game.feedback = null;
  game.timeLeft = ROUND_SECONDS;
  if (game.roundIndex + 1 >= ROUNDS_PER_GAME) {
    game.screen = SCREEN_OVER;
    return EVENT_OVER;
  }
  game.roundIndex += 1;
  game.screen = SCREEN_PLAY;
  return EVENT_NONE;
}

/** Advance the round clock by `seconds`; times out the round at zero. */
export function tickClock(game, seconds) {
  if (game.screen !== SCREEN_PLAY) return EVENT_NONE;
  game.timeLeft = Math.max(0, game.timeLeft - seconds);
  if (game.timeLeft <= 0) return timeOut(game);
  return EVENT_NONE;
}
