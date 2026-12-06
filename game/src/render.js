// DOM rendering for SOUND & SENSE: start, play, feedback and end screens as HTML strings.
// DOM (not canvas) keeps every law, sentence and checklist line sharp in screenshots. The
// play screen stacks HUD, contract laws, the live sentence, slot tabs, the active slot's
// tiles, the feedback checklist and the action buttons inside one 1280x720 frame.

import { SLOTS, describeSoundLaw, describeSenseLaw, describeSparkLaw, exampleTiles } from './words.js';
import { currentContract, liveLawStatus, contractTimeBonus, CONTRACTS_PER_RUN } from './engine.js';
import { buildShareText } from './storage.js';

export function escapeHtml(text) {
  return String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

export function formatClock(totalSeconds) {
  const seconds = Math.max(0, Math.ceil(totalSeconds));
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return minutes + ':' + String(rest).padStart(2, '0');
}

function heartsHtml(run) {
  let hearts = '';
  for (let i = 0; i < 3; i += 1) {
    hearts += '<span class="heart' + (i < run.hearts ? '' : ' heart-lost') + '" aria-hidden="true">♥</span>';
  }
  return hearts + '<span class="sr-only">' + run.hearts + ' hearts left</span>';
}

export function renderSentenceSegments(selections) {
  return selections.map((tile, slot) => {
    const phrase = tile ? escapeHtml(tile.text) : '_____';
    const blank = tile ? '' : ' seg-blank';
    return '<button type="button" class="seg slot-' + slot + blank + '" data-action="select-slot" data-slot="' + slot + '" aria-label="Slot ' + SLOTS[slot].label + ': ' + escapeHtml(tile ? tile.text : 'empty') + '">'
      + '<span class="seg-label">' + SLOTS[slot].label + '</span>'
      + '<span class="seg-phrase">' + phrase + '</span></button>';
  }).join('') + '<span class="seg-period">.</span>';
}

function lawStatusPill(status) {
  if (status === 'ok') return '<span class="law-icon law-ok" aria-label="satisfied">✓ OK</span>';
  if (status === 'bad') return '<span class="law-icon law-bad" aria-label="broken">✗ BROKEN</span>';
  return '<span class="law-icon law-open" aria-label="not yet satisfied">○ NOT YET</span>';
}

export function renderContractPanel(run) {
  const contract = currentContract(run);
  const status = liveLawStatus(contract, run.selections);
  const sparkPill = status.sparkOk
    ? '<span class="law-icon law-spark" aria-label="spark earned">★ SPARK +50</span>'
    : '<span class="law-icon law-open" aria-label="spark not yet">☆ SPARK NOT YET</span>';
  return '<section class="panel contract-panel" aria-label="Current contract">'
    + '<div class="contract-head"><span class="contract-title">CONTRACT ' + (run.index + 1) + ' OF ' + CONTRACTS_PER_RUN + '</span>'
    + '<span class="bonus-chip" data-bonus-chip>Bonus clock <span data-contract-timer>' + formatClock(run.timeLeftContract) + '</span> · up to +' + contractTimeBonus(run) + '</span></div>'
    + '<div class="law-line"><span class="law-tag tag-sound">SOUND</span><span class="law-text">' + escapeHtml(describeSoundLaw(contract.sound)) + '</span>' + lawStatusPill(status.sound) + '</div>'
    + '<div class="law-line"><span class="law-tag tag-sense">SENSE</span><span class="law-text">' + escapeHtml(describeSenseLaw(contract.sense)) + '</span>' + lawStatusPill(status.sense) + '</div>'
    + '<div class="law-line"><span class="law-tag tag-spark">SPARK</span><span class="law-text">' + escapeHtml(describeSparkLaw(contract.spark)) + ' <span class="law-count">(' + status.sparkCount + '/5 ' + contract.spark.mood + ')</span></span>' + sparkPill + '</div>'
    + '</section>';
}

export function renderSlotTabs(run) {
  const bad = run.feedback && !run.feedback.pass ? run.feedback.badSlots : [];
  return '<nav class="slot-tabs" aria-label="Sentence slots">' + SLOTS.map((slot, index) => {
    const tile = run.selections[index];
    const classes = ['slot-tab', 'slot-' + index];
    if (index === run.activeSlot) classes.push('tab-active');
    if (tile) classes.push('tab-filled');
    if (bad.includes(index)) classes.push('tab-bad');
    if (run.hintSlot === index) classes.push('tab-hint');
    return '<button type="button" class="' + classes.join(' ') + '" data-action="select-slot" data-slot="' + index + '">'
      + '<span class="tab-label">' + slot.label + '</span>'
      + '<span class="tab-value">' + escapeHtml(tile ? tile.text : slot.hint) + '</span></button>';
  }).join('') + '</nav>';
}

function tileChips(tile) {
  const tags = tile.tags.map((tag) => '<span class="chip chip-tag">' + escapeHtml(tag) + '</span>').join('');
  return '<span class="chip chip-start">' + tile.start + ' · ' + escapeHtml(tile.key) + '</span>'
    + '<span class="chip chip-echo">-' + escapeHtml(tile.ending) + '</span>'
    + tags
    + '<span class="chip chip-mood mood-' + tile.mood + '">' + tile.mood + '</span>';
}

export function renderTiles(run) {
  const contract = currentContract(run);
  const slot = run.activeSlot;
  const selected = run.selections[slot];
  const bad = run.feedback && !run.feedback.pass ? run.feedback.badSlots : [];
  const tiles = contract.options[slot].map((tile, position) => {
    const isSelected = selected && selected.id === tile.id;
    const classes = ['tile', 'slot-' + slot];
    if (isSelected) classes.push('tile-selected');
    if (bad.includes(slot) && isSelected) classes.push('tile-bad');
    return '<button type="button" class="' + classes.join(' ') + '" data-action="select-tile" data-tile-id="' + tile.id + '" data-tile-position="' + position + '" aria-pressed="' + (isSelected ? 'true' : 'false') + '">'
      + '<span class="tile-key" aria-hidden="true">' + (position + 1) + '</span>'
      + '<span class="tile-text">' + escapeHtml(tile.text) + '</span>'
      + '<span class="tile-chips">' + tileChips(tile) + '</span>'
      + (isSelected ? '<span class="tile-chosen">✓ chosen</span>' : '')
      + '</button>';
  }).join('');
  return '<section class="tiles-wrap" aria-label="Tiles for ' + SLOTS[slot].label + '">'
    + '<div class="tiles-head">Choose a <strong>' + SLOTS[slot].label + '</strong> tile <span class="tiles-hint">(' + SLOTS[slot].hint + ')</span></div>'
    + '<div class="tiles">' + tiles + '</div></section>';
}

function checklistLine(kind, ok, message) {
  const icon = kind === 'spark'
    ? (ok ? '<span class="check-icon check-spark">★</span>' : '<span class="check-icon check-open">☆</span>')
    : (ok ? '<span class="check-icon check-ok">✓</span>' : '<span class="check-icon check-bad">✗</span>');
  return '<div class="check-line">' + icon + '<span>' + escapeHtml(message) + '</span></div>';
}

function gainBreakdown(run) {
  if (!run.lastGain) return '';
  const parts = run.lastGain.parts;
  const bits = ['+' + parts.base + ' base'];
  if (parts.firstTry) bits.push('+' + parts.firstTry + ' first try');
  if (parts.spark) bits.push('+' + parts.spark + ' spark');
  if (parts.streak) bits.push('+' + parts.streak + ' combo');
  if (parts.time) bits.push('+' + parts.time + ' time');
  return '<div class="gain-line">Contract signed: <strong>+' + run.lastGain.gain + '</strong> <span class="gain-parts">(' + bits.join(' · ') + ')</span></div>';
}

export function renderFeedback(run) {
  if (run.feedback) {
    const feedback = run.feedback;
    const shake = feedback.pass ? '' : ' feedback-shake';
    const tone = feedback.pass ? 'feedback-good' : 'feedback-bad';
    let extra = '';
    if (feedback.pass) {
      extra = gainBreakdown(run)
        + '<button type="button" class="btn btn-next" data-action="next">' + (run.finished ? 'See results →' : 'Next contract →') + '</button>';
    } else if (run.finished) {
      extra = '<div class="feedback-note">That was the last heart. The run is over.</div>'
        + '<button type="button" class="btn btn-next" data-action="next">See results →</button>';
    } else {
      extra = '<div class="feedback-note">That check failed — 1 heart lost. Fix the red slots and submit again.</div>';
    }
    return '<section class="panel feedback-panel ' + tone + shake + '" aria-label="Law checklist">'
      + checklistLine('sound', feedback.sound.ok, feedback.sound.msg)
      + checklistLine('sense', feedback.sense.ok, feedback.sense.msg)
      + checklistLine('spark', feedback.spark.ok, feedback.spark.msg)
      + extra + '</section>';
  }
  const status = liveLawStatus(currentContract(run), run.selections);
  let body;
  if (status.sound === 'ok' && status.sense === 'ok') {
    const sparkNote = status.sparkOk ? ' Spark earned: +50 bonus ready.' : ' Spark not yet: ' + status.sparkCount + '/5 mood words, 4 would earn +50.';
    body = '<div class="feedback-prompt feedback-prompt-ready">Both laws satisfied: Sound OK, Sense OK. Press Submit to sign this contract.' + sparkNote + '</div>';
  } else {
    const unmet = [];
    if (status.sound !== 'ok') unmet.push('Sound');
    if (status.sense !== 'ok') unmet.push('Sense');
    body = '<div class="feedback-prompt">Choose one tile per slot. Still to satisfy: ' + unmet.join(' and ') + '. The law pills update live — submit when both read OK.</div>';
  }
  if (run.notice) body = '<div class="feedback-note feedback-notice">' + escapeHtml(run.notice) + '</div>' + body;
  if (run.hintMsg) body = '<div class="feedback-note feedback-hint">' + escapeHtml(run.hintMsg) + '</div>' + body;
  return '<section class="panel feedback-panel" aria-label="Guidance">' + body + '</section>';
}

export function renderHud(state) {
  const run = state.run;
  const modeLabel = run.mode === 'daily' ? 'Daily ' + run.dateStr : 'Endless';
  return '<header class="hud">'
    + '<div class="brand">SOUND <span class="brand-amp">&amp;</span> SENSE</div>'
    + '<div class="hud-stats">'
    + '<span class="hud-stat">Score <strong>' + run.score + '</strong></span>'
    + '<span class="hud-stat hud-hearts">' + heartsHtml(run) + '</span>'
    + '<span class="hud-stat">Time <strong data-run-timer>' + formatClock(run.timeLeftRun) + '</strong></span>'
    + '<span class="hud-stat">Contract <strong>' + (run.index + 1) + '/' + CONTRACTS_PER_RUN + '</strong></span>'
    + '<span class="hud-stat hud-mode">' + escapeHtml(modeLabel) + '</span>'
    + '</div>'
    + '<div class="hud-buttons">'
    + '<button type="button" class="btn btn-small" data-action="mute" aria-pressed="' + (state.muted ? 'true' : 'false') + '">' + (state.muted ? 'Sound off' : 'Sound on') + '</button>'
    + '<button type="button" class="btn btn-small" data-action="help">Help ?</button>'
    + '</div></header>';
}

export function renderPlayScreen(state) {
  const run = state.run;
  const hintLabel = 'Hint −15 (' + run.hintsLeft + ' left)';
  return '<div class="screen screen-play">'
    + renderHud(state)
    + renderContractPanel(run)
    + '<section class="panel sentence-panel" aria-label="Your sentence"><div class="sentence">' + renderSentenceSegments(run.selections) + '</div></section>'
    + renderSlotTabs(run)
    + renderTiles(run)
    + renderFeedback(run)
    + '<div class="action-row">'
    + '<button type="button" class="btn btn-submit" data-action="submit">Submit sentence ⏎</button>'
    + '<button type="button" class="btn" data-action="hint"' + (run.hintsLeft <= 0 ? ' disabled' : '') + '>' + hintLabel + '</button>'
    + '<button type="button" class="btn" data-action="restart">Restart run R</button>'
    + '</div></div>';
}

export function renderHowTo() {
  return '<div class="howto-grid">'
    + '<section class="panel howto-panel"><h3>How to play</h3><ul>'
    + '<li>Build a 5-part sentence: <strong>WHO → ACTION → THING → PLACE → TWIST</strong>. Pick one word tile per slot.</li>'
    + '<li>Obey the <strong>Sound law</strong>: two slots start with the same letter, or ACTION and TWIST share an ending echo (polished / vanished).</li>'
    + '<li>Obey the <strong>Sense law</strong>: two slots carry the named meanings (THING = food, PLACE = water).</li>'
    + '<li><strong>Spark bonus:</strong> 4+ words share the spark mood — cozy, wild or bright — for +50.</li>'
    + '<li>Sign <strong>6 contracts</strong> to win. A failed submit costs 1 of 3 hearts. The run clock is 6:00. Hints cost 15 points (3 per run).</li>'
    + '</ul></section>'
    + '<section class="panel howto-panel"><h3>Controls &amp; scoring</h3><ul>'
    + '<li>Click or tap a slot, then a tile. Keyboard: <strong>← →</strong> change slot, <strong>↑ ↓</strong> change tile, <strong>1–4</strong> pick a tile.</li>'
    + '<li><strong>Enter</strong> submits · <strong>H</strong> hint · <strong>R</strong> restart · <strong>M</strong> mute · <strong>?</strong> help.</li>'
    + '<li>Scoring: 100 per contract · +25 first try · +50 spark · combo +10 per streak step (max +50) · time bonus up to +30.</li>'
    + '<li class="howto-twist">The twist: every word must <em>sound</em> right and <em>mean</em> right at the same time — one tile can fix the sound and break the sense.</li>'
    + '</ul></section></div>';
}

export function renderStartScreen(state) {
  const dailyDone = state.best.dailyDoneDate === state.today;
  const example = exampleTiles();
  return '<div class="screen screen-start">'
    + '<h1 class="game-title">SOUND <span class="brand-amp">&amp;</span> SENSE</h1>'
    + '<p class="game-subtitle">Sentence contracts where every word must sound right and mean right.</p>'
    + '<div class="panel example-panel"><div class="example-label">A signed sentence — sailor and spoon share the letter S:</div>'
    + '<div class="sentence sentence-example">' + renderSentenceSegments(example) + '</div></div>'
    + renderHowTo()
    + '<div class="start-actions">'
    + '<button type="button" class="btn btn-big btn-submit" data-action="start-daily">Daily Challenge · ' + escapeHtml(state.today) + '</button>'
    + '<button type="button" class="btn btn-big" data-action="start-endless">Endless Run</button>'
    + '</div>'
    + '<p class="best-line">Best score <strong>' + state.best.score + '</strong> · Best streak <strong>' + state.best.streak + '</strong>'
    + (dailyDone ? ' · <span class="daily-done">Daily complete ✓ — play again to beat it</span>' : '')
    + '</p></div>';
}

export function renderEndScreen(state) {
  const run = state.run;
  const heading = run.won ? 'Every contract signed!' : run.loseReason === 'time' ? "Time's up" : 'Out of hearts';
  const subline = run.won
    ? 'Six sentences, every word sounding right and meaning right.'
    : run.loseReason === 'time'
      ? 'The six-minute clock ran out at contract ' + (run.index + 1) + ' of ' + CONTRACTS_PER_RUN + '.'
      : 'Three failed checks ended the run at contract ' + (run.index + 1) + ' of ' + CONTRACTS_PER_RUN + '.';
  const rows = run.results.map((result) => {
    const badges = [];
    if (result.firstTry) badges.push('first try');
    if (result.spark) badges.push('spark ★');
    return '<div class="result-row"><span class="result-num">' + (result.index + 1) + '.</span>'
      + '<span class="result-sentence">' + escapeHtml(result.sentence) + '</span>'
      + '<span class="result-gain">+' + result.gain + (badges.length ? ' <span class="result-badges">(' + badges.join(', ') + ')</span>' : '') + '</span></div>';
  }).join('');
  const unsigned = run.won ? '' : '<div class="result-row result-unsigned"><span class="result-num">' + (run.index + 1) + '.</span><span class="result-sentence">Contract not signed — ' + escapeHtml(run.selections.map((tile) => (tile ? tile.text : '_____')).join(' ') + '.') + '</span><span class="result-gain">+0</span></div>';
  return '<div class="screen screen-end">'
    + '<h2 class="end-heading">' + heading + '</h2>'
    + '<p class="end-subline">' + escapeHtml(subline) + '</p>'
    + '<div class="end-score">Score <strong>' + run.score + '</strong></div>'
    + '<div class="end-stats"><span>Contracts <strong>' + run.contractsPassed + '/' + CONTRACTS_PER_RUN + '</strong></span>'
    + '<span>Best streak <strong>' + run.bestStreak + '</strong></span>'
    + '<span>Hearts left <strong>' + run.hearts + '</strong></span>'
    + '<span>Time left <strong>' + formatClock(run.timeLeftRun) + '</strong></span>'
    + '<span>Best score <strong>' + state.best.score + '</strong></span></div>'
    + '<section class="panel results-panel" aria-label="Contract breakdown">' + rows + unsigned + '</section>'
    + '<section class="panel share-panel" aria-label="Share card"><div class="share-label">Share card</div>'
    + '<p class="share-text" id="share-text">' + escapeHtml(buildShareText(run)) + '</p>'
    + '<button type="button" class="btn" data-action="copy-share">' + (state.copied ? 'Copied ✓' : 'Copy share text') + '</button></section>'
    + '<div class="start-actions">'
    + '<button type="button" class="btn btn-big btn-submit" data-action="play-again">Play again</button>'
    + '<button type="button" class="btn btn-big" data-action="to-start">Start screen</button>'
    + '</div></div>';
}

export function renderHelpOverlay() {
  return '<div class="help-overlay" role="dialog" aria-modal="true" aria-label="Help">'
    + '<div class="help-card"><div class="help-head"><h2>SOUND &amp; SENSE — help</h2>'
    + '<button type="button" class="btn btn-small" data-action="close-help">Close ✗</button></div>'
    + renderHowTo()
    + '<p class="help-note">Tile chips tell the truth: the first chip shows the start letter and key word, the -chip shows the ending echo, then meaning chips and the mood. A tile can satisfy one law and break the other — check both lights before you submit.</p>'
    + '</div></div>';
}

export function renderApp(state) {
  let html = '';
  if (state.screen === 'play' && state.run) html = renderPlayScreen(state);
  else if (state.screen === 'end' && state.run) html = renderEndScreen(state);
  else html = renderStartScreen(state);
  if (state.helpOpen) html += renderHelpOverlay();
  return html;
}

export function renderTimers(state) {
  if (!state.run) return;
  const runTimer = document.querySelector('[data-run-timer]');
  if (runTimer) runTimer.textContent = formatClock(state.run.timeLeftRun);
  const contractTimer = document.querySelector('[data-contract-timer]');
  if (contractTimer) contractTimer.textContent = formatClock(state.run.timeLeftContract);
  const bonusChip = document.querySelector('[data-bonus-chip]');
  if (bonusChip) {
    bonusChip.innerHTML = 'Bonus clock <span data-contract-timer>' + formatClock(state.run.timeLeftContract) + '</span> · up to +' + contractTimeBonus(state.run);
  }
}
