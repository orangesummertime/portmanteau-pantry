// Paints the pantry: every screen is plain DOM, so the rules, the clue, the
// tiles and the feedback are all readable text — in the browser and in a
// screenshot. The timer bar is the only thing that updates every tick; the
// rest is redrawn when the game state changes.
import { ROUNDS_PER_GAME, ROUND_SECONDS, SCREEN_FEEDBACK, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, currentRound, rankFor } from './game.js';
import { blendWords } from './words.js';

const $ = (id) => document.getElementById(id);

function show(id, visible) {
  $(id).classList.toggle('hidden', !visible);
}

/** A tile's word with the letters it lends to a blend highlighted. */
function tileLabel(tile, role) {
  const word = tile.display;
  if (role === 'first') {
    return `<span class="kept">${word.slice(0, tile.front)}</span>${word.slice(tile.front)}`;
  }
  if (role === 'second') {
    const cut = word.length - tile.tail;
    return `${word.slice(0, cut)}<span class="kept">${word.slice(cut)}</span>`;
  }
  return word;
}

export function createRenderer(document) {
  const timerFill = $('timer-fill', document);
  const timerText = $('timer-text', document);

  function drawTitle(game, best) {
    show('title-screen', true);
    show('play-screen', false);
    show('feedback-screen', false);
    show('over-screen', false);
    $('best-line', document).textContent = best > 0 ? `Best service so far: ${best} points.` : 'Your first shift starts now — no score on the board yet.';
  }

  function drawPlay(game) {
    show('title-screen', false);
    show('play-screen', true);
    show('feedback-screen', false);
    show('over-screen', false);
    const round = currentRound(game);
    $('clue-text', document).textContent = round.clue;
    $('round-label', document).textContent = `Dish ${game.roundIndex + 1} of ${ROUNDS_PER_GAME}`;
    const picked = game.picks.map((index) => round.tray[index]);
    const preview = $('dish-preview', document);
    if (picked.length === 0) {
      preview.innerHTML = '<span class="dish-empty">Pick two ingredients…</span>';
    } else if (picked.length === 1) {
      const first = picked[0];
      preview.innerHTML = `<span class="kept">${first.display.slice(0, first.front)}</span><span class="dish-rest">${first.display.slice(first.front)}</span> <span class="dish-plus">+</span> <span class="dish-empty">?</span>`;
    }
    const tray = $('tray', document);
    tray.innerHTML = '';
    round.tray.forEach((tile, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'tile';
      const role = game.picks[0] === index ? 'first' : game.picks[1] === index ? 'second' : null;
      if (role) button.classList.add('picked', role);
      if (game.picks.includes(index)) button.disabled = true;
      button.setAttribute('aria-label', `Ingredient ${index + 1}: ${tile.display}`);
      button.innerHTML = `<span class="tile-key">${index + 1}</span><span class="tile-word">${tileLabel(tile, role)}</span>`;
      button.addEventListener('click', () => {
        document.dispatchEvent(new CustomEvent('pantry-pick', { detail: index }));
      });
      tray.appendChild(button);
    });
    $('streak-line', document).textContent = game.streak >= 2 ? `🔥 ${game.streak} in a row — streak bonus growing!` : game.streak === 1 ? '1 in a row — keep the streak alive!' : 'No streak yet — serve two in a row for a bonus.';
  }

  function drawFeedback(game) {
    show('title-screen', false);
    show('play-screen', false);
    show('feedback-screen', true);
    show('over-screen', false);
    const feedback = game.feedback;
    const card = $('feedback-card', document);
    card.classList.toggle('right', feedback.right);
    card.classList.toggle('wrong', !feedback.right);
    $('feedback-title', document).textContent = feedback.right ? 'Served!' : feedback.dish ? 'Wrong dish!' : "Time's up!";
    $('feedback-dish', document).textContent = (feedback.dish ?? feedback.answer).toUpperCase();
    $('feedback-message', document).textContent = feedback.message;
    $('feedback-answer', document).textContent = feedback.right
      ? `That was the dish: ${feedback.answer.toUpperCase()}.`
      : `The dish the clue ordered was ${feedback.answer.toUpperCase()}.`;
    $('feedback-points', document).textContent = feedback.right
      ? `+${feedback.gain} points (100 base + speed & streak bonus)`
      : 'No points — and the streak is broken.';
    $('feedback-score', document).textContent = `Score: ${game.score} · ${game.correct} of ${game.roundIndex + 1} dishes served`;
  }

  function drawOver(game, best) {
    show('title-screen', false);
    show('play-screen', false);
    show('feedback-screen', false);
    show('over-screen', true);
    $('final-score', document).textContent = String(game.score);
    $('final-detail', document).textContent = `${game.correct} of ${ROUNDS_PER_GAME} dishes served · best streak ${game.bestStreak}`;
    $('final-rank', document).textContent = rankFor(game.score, game.correct);
    $('final-best', document).textContent = game.score >= best && game.score > 0
      ? 'A new best service! The pantry applauds you.'
      : `Best service on this board: ${best} points.`;
  }

  return {
    /** Redraw everything from the game state. */
    draw(game, best) {
      $('score-value', document).textContent = String(game.score);
      $('round-value', document).textContent = game.screen === SCREEN_TITLE ? '—' : `${Math.min(game.roundIndex + 1, ROUNDS_PER_GAME)}/${ROUNDS_PER_GAME}`;
      $('best-value', document).textContent = String(Math.max(best, game.score));
      if (game.screen === SCREEN_TITLE) drawTitle(game, best);
      else if (game.screen === SCREEN_PLAY) drawPlay(game);
      else if (game.screen === SCREEN_FEEDBACK) drawFeedback(game);
      else if (game.screen === SCREEN_OVER) drawOver(game, best);
      this.updateTimer(game);
    },

    /** The clock only: called every tick so the bar moves without a full redraw. */
    updateTimer(game) {
      const seconds = Math.max(0, game.timeLeft);
      timerFill.style.width = `${(seconds / ROUND_SECONDS) * 100}%`;
      timerFill.classList.toggle('low', seconds <= 5 && game.screen === SCREEN_PLAY);
      timerText.textContent = game.screen === SCREEN_PLAY ? `${seconds.toFixed(1)}s` : '—';
    },

    /** The help overlay (H or the ? button); the game pauses while it is open. */
    setHelp(open) {
      show('help-overlay', open);
      $('help-button', document).setAttribute('aria-expanded', String(open));
    },

    setMuted(muted) {
      $('mute-button', document).textContent = muted ? '🔇 Sound off' : '🔊 Sound on';
    },
  };
}
