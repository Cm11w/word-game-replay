// Boot and game flow for SOUND & SENSE: screen routing (start, play, end), run lifecycle,
// the one-second clocks, keyboard play and the screenshot-scene mode. Rendering lives in
// render.js, rules in engine.js, persistence in storage.js and blips in audio.js.
//
// ?seed=N fixes the contracts. ?shot=start|play|feedback|end (with &seed=N) stages that
// scene through the real engine instead of starting the clocks, then sets __shotReady.

import { createRun, currentContract, selectTile, submitSelection, advanceContract, useHint, tickRun, dailySeed } from './engine.js';
import { SLOTS, describeSoundLaw, describeSenseLaw } from './words.js';
import { renderApp, renderTimers } from './render.js';
import { attachInput } from './input.js';
import { createAudio } from './audio.js';
import { loadBest, recordRun, loadMuted, saveMuted, buildShareText, copyTextToClipboard } from './storage.js';
import { stageShot, SHOT_DATE } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const fixedSeed = Number.isInteger(seedParam) ? seedParam >>> 0 : null;

const appElement = document.getElementById('app');
const statusElement = document.getElementById('status');
const audio = createAudio();

function todayString() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return now.getFullYear() + '-' + month + '-' + day;
}

const state = {
  screen: 'start',
  run: null,
  best: loadBest(),
  today: todayString(),
  muted: loadMuted(),
  helpOpen: false,
  copied: false,
  shotMode: Boolean(shotName),
};
audio.setMuted(state.muted);

let advanceTimer = null;
let copiedTimer = null;
let lastTickAt = performance.now();

function announce(message) {
  statusElement.textContent = message;
}

function focusActiveTile() {
  if (state.screen !== 'play' || !state.run || state.helpOpen) return;
  const run = state.run;
  const selected = run.selections[run.activeSlot];
  const selector = selected
    ? '[data-tile-id="' + selected.id + '"]'
    : '[data-tile-position="0"]';
  const tile = appElement.querySelector(selector);
  if (tile) tile.focus({ preventScroll: true });
}

function render() {
  appElement.innerHTML = renderApp(state);
  focusActiveTile();
}

function clearAdvanceTimer() {
  if (advanceTimer !== null) {
    window.clearTimeout(advanceTimer);
    advanceTimer = null;
  }
}

function enterEndScreen() {
  clearAdvanceTimer();
  if (state.run && !state.run.recorded) {
    state.run.recorded = true;
    state.best = recordRun(state.run);
    audio.play(state.run.won ? 'win' : 'lose');
    announce(state.run.won
      ? 'Run complete. Score ' + state.run.score + '.'
      : 'Run over. Score ' + state.run.score + '.');
  }
  state.screen = 'end';
  state.copied = false;
  render();
}

function advanceAfterFeedback() {
  clearAdvanceTimer();
  if (!state.run) return;
  if (state.run.finished) {
    enterEndScreen();
    return;
  }
  advanceContract(state.run);
  const contract = currentContract(state.run);
  announce('Contract ' + (state.run.index + 1) + '. ' + describeSoundLaw(contract.sound) + ' ' + describeSenseLaw(contract.sense));
  render();
}

function scheduleAdvance() {
  clearAdvanceTimer();
  advanceTimer = window.setTimeout(advanceAfterFeedback, 2800);
}

function startRun(mode) {
  clearAdvanceTimer();
  const seed = fixedSeed !== null
    ? fixedSeed
    : mode === 'daily'
      ? dailySeed(state.today)
      : Math.floor(Math.random() * 4294967296) >>> 0;
  state.run = createRun(seed, mode, state.today);
  state.screen = 'play';
  state.helpOpen = false;
  state.copied = false;
  lastTickAt = performance.now();
  const contract = currentContract(state.run);
  announce('Contract 1. ' + describeSoundLaw(contract.sound) + ' ' + describeSenseLaw(contract.sense));
  render();
}

function handleSubmit() {
  const run = state.run;
  if (!run || state.screen !== 'play') return;
  if (run.feedback && run.feedback.pass) {
    advanceAfterFeedback();
    return;
  }
  const result = submitSelection(run);
  if (result.type === 'incomplete') {
    audio.play('hint');
    announce(run.notice);
    render();
    return;
  }
  if (result.type === 'pass') {
    audio.play('good');
    announce('Contract signed. Plus ' + result.gain + ' points. Score ' + run.score + '.');
    render();
    scheduleAdvance();
    return;
  }
  audio.play('bad');
  announce('Check failed. ' + result.evaluation.sound.msg + ' ' + result.evaluation.sense.msg + ' Hearts left ' + run.hearts + '.');
  render();
  if (run.finished) scheduleAdvance();
}

function handleHint() {
  const run = state.run;
  if (!run || state.screen !== 'play') return;
  const result = useHint(run);
  if (result.ok) audio.play('hint');
  announce(result.msg);
  if (!result.ok) run.hintMsg = result.msg;
  render();
}

function chooseSlot(slotIndex) {
  const run = state.run;
  if (!run) return;
  run.activeSlot = ((slotIndex % 5) + 5) % 5;
  audio.play('slot');
  render();
}

function chooseTileByPosition(position) {
  const run = state.run;
  if (!run) return;
  const tile = currentContract(run).options[run.activeSlot][position];
  if (tile && selectTile(run, run.activeSlot, tile.id)) {
    audio.play('select');
    render();
  }
}

function cycleTile(step) {
  const run = state.run;
  if (!run) return;
  const options = currentContract(run).options[run.activeSlot];
  const selected = run.selections[run.activeSlot];
  const current = selected ? options.findIndex((tile) => tile.id === selected.id) : -1;
  const next = current < 0 ? (step > 0 ? 0 : options.length - 1) : (current + step + options.length) % options.length;
  chooseTileByPosition(next);
}

function onAction(action, dataset) {
  if (action === 'start-daily') startRun('daily');
  else if (action === 'start-endless') startRun('endless');
  else if (action === 'play-again') startRun(state.run ? state.run.mode : 'daily');
  else if (action === 'restart') startRun(state.run ? state.run.mode : 'daily');
  else if (action === 'to-start') {
    clearAdvanceTimer();
    state.screen = 'start';
    state.helpOpen = false;
    render();
  } else if (action === 'select-slot') chooseSlot(Number.parseInt(dataset.slot, 10));
  else if (action === 'select-tile') {
    const run = state.run;
    if (run && selectTile(run, run.activeSlot, dataset.tileId)) {
      audio.play('select');
      render();
    }
  } else if (action === 'submit') handleSubmit();
  else if (action === 'hint') handleHint();
  else if (action === 'next') advanceAfterFeedback();
  else if (action === 'help') {
    state.helpOpen = true;
    render();
  } else if (action === 'close-help') {
    state.helpOpen = false;
    render();
  } else if (action === 'mute') {
    state.muted = !state.muted;
    audio.setMuted(state.muted);
    saveMuted(state.muted);
    render();
  } else if (action === 'copy-share') {
    if (!state.run) return;
    copyTextToClipboard(buildShareText(state.run)).then((copied) => {
      state.copied = copied;
      announce(copied ? 'Share text copied.' : 'Copy failed — select the share text and copy it manually.');
      render();
      if (copiedTimer !== null) window.clearTimeout(copiedTimer);
      copiedTimer = window.setTimeout(() => {
        state.copied = false;
        if (state.screen === 'end') render();
      }, 2400);
    });
  }
}

function onKey(event) {
  const key = event.key;
  if (state.helpOpen) {
    if (key === 'Escape' || key === '?') {
      state.helpOpen = false;
      render();
    }
    return;
  }
  if (key === 'm' || key === 'M') {
    onAction('mute', {});
    return;
  }
  if (key === '?') {
    state.helpOpen = true;
    render();
    return;
  }
  if (state.screen === 'start') {
    if (key === 'Enter') {
      event.preventDefault();
      startRun('daily');
    } else if (key === 'e' || key === 'E') startRun('endless');
    return;
  }
  if (state.screen === 'end') {
    if (key === 'Enter') {
      event.preventDefault();
      startRun(state.run.mode);
    } else if (key === 'r' || key === 'R') startRun(state.run.mode);
    return;
  }
  if (state.screen !== 'play' || !state.run) return;
  if (key === 'ArrowLeft') {
    event.preventDefault();
    chooseSlot(state.run.activeSlot - 1);
  } else if (key === 'ArrowRight') {
    event.preventDefault();
    chooseSlot(state.run.activeSlot + 1);
  } else if (key === 'ArrowDown') {
    event.preventDefault();
    cycleTile(1);
  } else if (key === 'ArrowUp') {
    event.preventDefault();
    cycleTile(-1);
  } else if (key >= '1' && key <= '4') {
    chooseTileByPosition(Number.parseInt(key, 10) - 1);
  } else if (key === 'Enter') {
    event.preventDefault();
    handleSubmit();
  } else if (key === 'h' || key === 'H') handleHint();
  else if (key === 'r' || key === 'R') startRun(state.run.mode);
}

function tickClocks() {
  const now = performance.now();
  const dt = Math.min(1, Math.max(0, (now - lastTickAt) / 1000));
  lastTickAt = now;
  if (state.screen !== 'play' || !state.run || state.run.finished || state.helpOpen || document.hidden) return;
  tickRun(state.run, dt);
  renderTimers(state);
  if (state.run.finished && state.run.loseReason === 'time') {
    announce("Time's up. Score " + state.run.score + '.');
    enterEndScreen();
  }
}

function runShotScene() {
  const staged = stageShot(shotName, fixedSeed !== null ? fixedSeed : 1);
  state.screen = staged.screen;
  state.run = staged.run;
  state.best = staged.best;
  state.today = SHOT_DATE;
  state.helpOpen = false;
  render();
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      document.body.dataset.shotReady = 'true';
      window.__shotReady = true;
    });
  });
}

if (state.shotMode) {
  runShotScene();
} else {
  attachInput(appElement, {
    onAction,
    onKey,
    onGesture: () => audio.ensure(),
  });
  render();
  window.setInterval(tickClocks, 200);
}
