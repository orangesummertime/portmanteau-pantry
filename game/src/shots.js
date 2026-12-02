// The screenshot scenes behind ?shot=start|play|end. Each one plays the real
// rules forward from a fresh game with a fixed seed, so the frame is what a
// short game really looks like and the same seed always gives the same frame:
//   start — the title screen, rules and controls on show;
//   play  — mid-game: round 3 in progress, two dishes already served, the first
//           ingredient of the third dish picked, clock running;
//   end   — the finished game: ten dishes served, final score and rank.
//
// The staged play uses the same pickTile / nextRound calls a player makes, with
// fixed thinking times, so the scores and streaks in the frames are real.
import { EVENT_OVER, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, currentRound, nextRound, pickTile, startGame, tickClock } from './game.js';

const PLAY_ROUNDS_DONE = 2;
const PLAY_THINK_SECONDS = 6.2;
const END_THINK_SECONDS = 6.2;
/** Rounds the end scene answers wrong on purpose, so its score is not perfect. */
const END_WRONG_ROUNDS = new Set([4, 7, 9]);

/** The tray index of the tile that is the round's first correct ingredient. */
function correctFirstIndex(round) {
  return round.tray.indexOf(round.correctFirst);
}

/** The tray index of the round's second correct ingredient. */
function correctSecondIndex(round) {
  return round.tray.indexOf(round.correctSecond);
}

/** Play one round well: wait, then pick the two ingredients that serve the dish. */
function serveRoundWell(game, thinkSeconds) {
  tickClock(game, thinkSeconds);
  pickTile(game, correctFirstIndex(currentRound(game)));
  pickTile(game, correctSecondIndex(currentRound(game)));
  nextRound(game);
}

/** Play one round badly: pick the first decoy, then the first correct word. */
function serveRoundBadly(game, thinkSeconds) {
  const round = currentRound(game);
  tickClock(game, thinkSeconds);
  const decoy = round.tray.findIndex((tile) => tile !== round.correctFirst && tile !== round.correctSecond);
  pickTile(game, decoy);
  pickTile(game, correctFirstIndex(round));
  nextRound(game);
}

/**
 * Set `game` to the named scene (start, play or end; any other name is start)
 * and return the screen to draw over it.
 */
export function stageShot(name, game) {
  if (name !== 'play' && name !== 'end') {
    game.screen = SCREEN_TITLE;
    return { screen: SCREEN_TITLE };
  }
  startGame(game);
  if (name === 'play') {
    for (let round = 0; round < PLAY_ROUNDS_DONE; round += 1) serveRoundWell(game, PLAY_THINK_SECONDS);
    // Round 3 in progress: one ingredient picked, clock part-run.
    tickClock(game, 7.6);
    pickTile(game, correctFirstIndex(currentRound(game)));
    return { screen: SCREEN_PLAY };
  }
  for (let round = 0; round < 10; round += 1) {
    if (END_WRONG_ROUNDS.has(round)) serveRoundBadly(game, END_THINK_SECONDS);
    else serveRoundWell(game, END_THINK_SECONDS);
  }
  return { screen: game.screen === SCREEN_OVER ? SCREEN_OVER : SCREEN_PLAY };
}
