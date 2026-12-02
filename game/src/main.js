// Boot and the one loop: the game is DOM, so the loop is a 100 ms clock tick
// while a round is running, plus keyboard and mouse input. The game moves
// between four screens: title, play, feedback and game over.
//
// ?seed=N fixes the dealt rounds. ?shot=start|play|end (with &seed=N) stages
// that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.
import { BEST_KEY } from './config.js';
import { createRandom } from './random.js';
import { bankIsSound } from './words.js';
import { EVENT_CORRECT, EVENT_OVER, EVENT_TIMEOUT, EVENT_WRONG, SCREEN_FEEDBACK, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, createGame, nextRound, pickTile, startGame, tickClock } from './game.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';
import { isMuted, soundCorrect, soundOver, soundPick, soundTick, soundWrong, toggleMute } from './sound.js';

const TICK_MS = 100;
const TICK_SECONDS = TICK_MS / 1000;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

if (!bankIsSound()) throw new Error('Portmanteau Pantry: the round bank does not blend to its answers');

const game = createGame(createRandom(seed));
const renderer = createRenderer(document);
const status = document.getElementById('status');
let best = readBest();
let helpOpen = false;
let lastTickSecond = -1;

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

// Screen readers (and anyone watching the page's text) hear the screen changes and each dish.
function announce(message) {
  status.textContent = message;
}

function redraw() {
  renderer.draw(game, best);
}

function finishGame() {
  if (game.score > best) {
    best = game.score;
    saveBest(best);
  }
  soundOver();
  redraw();
  announce(`Service complete. Score ${game.score}, ${game.correct} of 10 dishes served.`);
}

function handleEvents(events) {
  if (events & EVENT_CORRECT) {
    soundCorrect();
    announce(game.feedback.message);
  } else if (events & EVENT_WRONG) {
    soundWrong();
    announce(game.feedback.message);
  } else if (events & EVENT_TIMEOUT) {
    soundWrong();
    announce(game.feedback.message);
  }
  if (events & EVENT_OVER) finishGame();
  redraw();
}

function startPlaying() {
  startGame(game);
  lastTickSecond = -1;
  redraw();
  announce('Playing. Ten dishes, twenty seconds each. Pick two ingredients per dish.');
}

function toggleHelp() {
  helpOpen = !helpOpen;
  renderer.setHelp(helpOpen);
  announce(helpOpen ? 'How to play open. The clock is paused.' : 'How to play closed.');
}

function runShot(name) {
  const scene = stageShot(name, game);
  if (scene.screen === SCREEN_OVER && game.score > best) best = game.score;
  let painted = 0;
  function paint() {
    renderer.draw(game, best);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  document.addEventListener('pantry-pick', (event) => {
    if (helpOpen) return;
    const events = pickTile(game, event.detail);
    if (events & 1) soundPick();
    handleEvents(events);
  });

  document.getElementById('start-button').addEventListener('click', startPlaying);
  document.getElementById('next-button').addEventListener('click', () => {
    handleEvents(nextRound(game));
  });
  document.getElementById('again-button').addEventListener('click', startPlaying);
  document.getElementById('help-button').addEventListener('click', toggleHelp);
  document.getElementById('help-close').addEventListener('click', toggleHelp);
  document.getElementById('mute-button').addEventListener('click', () => {
    renderer.setMuted(toggleMute());
  });

  document.addEventListener('keydown', (event) => {
    if (event.key >= '1' && event.key <= '6' && game.screen === SCREEN_PLAY && !helpOpen) {
      const events = pickTile(game, Number(event.key) - 1);
      if (events & 1) soundPick();
      handleEvents(events);
      return;
    }
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (helpOpen) {
        toggleHelp();
      } else if (game.screen === SCREEN_TITLE || game.screen === SCREEN_OVER) {
        startPlaying();
      } else if (game.screen === SCREEN_FEEDBACK) {
        handleEvents(nextRound(game));
      }
      return;
    }
    if (event.key === 'h' || event.key === 'H' || event.key === '?') toggleHelp();
    if (event.key === 'm' || event.key === 'M') renderer.setMuted(toggleMute());
  });

  // The clock: while a round runs and help is closed, count down; a low clock ticks.
  setInterval(() => {
    if (game.screen !== SCREEN_PLAY || helpOpen) return;
    const events = tickClock(game, TICK_SECONDS);
    const whole = Math.ceil(game.timeLeft);
    if (whole !== lastTickSecond) {
      lastTickSecond = whole;
      if (whole <= 5 && whole > 0) soundTick();
    }
    if (events) handleEvents(events);
    else renderer.updateTimer(game);
  }, TICK_MS);

  // Leaving the tab opens help (and so pauses the clock) rather than letting a round run unseen.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && game.screen === SCREEN_PLAY && !helpOpen) toggleHelp();
  });

  renderer.setMuted(isMuted());
  redraw();
  announce('Portmanteau Pantry. Press Enter or click Start cooking to play.');
}

if (shot) runShot(shot);
else runGame();
