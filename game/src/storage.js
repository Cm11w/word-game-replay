// Best-score persistence and the share card text for SOUND & SENSE. Storage is best-effort:
// every access is wrapped so private windows or blocked storage simply keep scores in memory
// for the visit instead of breaking the game.

const BEST_SCORE_KEY = 'sound-sense-best-score';
const BEST_STREAK_KEY = 'sound-sense-best-streak';
const DAILY_DONE_KEY = 'sound-sense-daily-done';
const MUTED_KEY = 'sound-sense-muted';

function readValue(key) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeValue(key, value) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Storage unavailable: the run still plays, only the record is lost.
  }
}

function readInt(key) {
  const parsed = Number.parseInt(readValue(key) ?? '0', 10);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : 0;
}

export function loadBest() {
  return {
    score: readInt(BEST_SCORE_KEY),
    streak: readInt(BEST_STREAK_KEY),
    dailyDoneDate: readValue(DAILY_DONE_KEY) ?? '',
  };
}

export function recordRun(run) {
  const best = loadBest();
  if (run.score > best.score) {
    best.score = run.score;
    writeValue(BEST_SCORE_KEY, String(best.score));
  }
  if (run.bestStreak > best.streak) {
    best.streak = run.bestStreak;
    writeValue(BEST_STREAK_KEY, String(best.streak));
  }
  if (run.mode === 'daily' && run.won) {
    best.dailyDoneDate = run.dateStr;
    writeValue(DAILY_DONE_KEY, run.dateStr);
  }
  return best;
}

export function loadMuted() {
  return readValue(MUTED_KEY) === '1';
}

export function saveMuted(muted) {
  writeValue(MUTED_KEY, muted ? '1' : '0');
}

export function buildShareText(run) {
  const modeLabel = run.mode === 'daily' ? 'Daily ' + run.dateStr : 'Endless';
  return 'SOUND & SENSE ' + modeLabel + ' — ' + run.contractsPassed + '/6 contracts, score ' + run.score
    + ', best streak ' + run.bestStreak + '. Every word sounded right and meant right.';
}

export async function copyTextToClipboard(text) {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to the textarea path below.
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    const copied = document.execCommand('copy');
    area.remove();
    return copied;
  } catch {
    return false;
  }
}
