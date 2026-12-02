// The rules engine for SOUND & SENSE: seeded contract generation, law evaluation, scoring and
// the run state machine. Pure logic with no DOM access, so the same functions drive the live
// game, the screenshot scenes and the node test harness.
//
// A contract is generated solution-first: pick one tile per slot, derive the Sound and Sense
// laws from that solution (so a solution always exists), then offer the solution tile plus
// three distractors per slot, preferring distractors that break a law so the puzzle is not
// trivial. Everything draws from one mulberry32 stream, so a seed always yields the same run.

import { SLOTS, MOODS, poolForSlot, slotLabel, findTileByKey } from './words.js';

export const CONTRACTS_PER_RUN = 6;
export const START_HEARTS = 3;
export const RUN_SECONDS = 360;
export const CONTRACT_SECONDS = 60;
export const HINTS_PER_RUN = 3;
export const HINT_COST = 15;
export const OPTIONS_PER_SLOT = 4;

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function nextRandom() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashString(text) {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function dailySeed(dateStr) {
  return hashString('sound-sense-daily-' + dateStr);
}

function pick(rng, list) {
  return list[Math.floor(rng() * list.length)];
}

function shuffle(rng, list) {
  const copy = list.slice();
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

function rarestTagOf(tile, pool) {
  let best = tile.tags[0];
  let bestCount = Infinity;
  for (const tag of tile.tags) {
    const count = pool.reduce((sum, other) => sum + (other.tags.includes(tag) ? 1 : 0), 0);
    if (count < bestCount) {
      bestCount = count;
      best = tag;
    }
  }
  return best;
}

function moodCounts(tiles) {
  const counts = { cozy: 0, wild: 0, bright: 0 };
  for (const tile of tiles) counts[tile.mood] += 1;
  return counts;
}

// How strongly a distractor works against the laws: law-breaking tiles make the puzzle real.
function violationScore(tile, slotIndex, sound, sense, spark) {
  let score = 0;
  if (sound.kind === 'allit' && sound.slots.includes(slotIndex) && tile.start !== sound.letter) score += 2;
  if (sound.kind === 'echo' && (slotIndex === 1 || slotIndex === 4) && tile.ending !== sound.ending) score += 2;
  if (slotIndex === sense.slots[0] && !tile.tags.includes(sense.tags[0])) score += 2;
  if (slotIndex === sense.slots[1] && !tile.tags.includes(sense.tags[1])) score += 2;
  if (tile.mood !== spark.mood) score += 1;
  return score;
}

function buildOptions(rng, slotIndex, solutionTile, sound, sense, spark) {
  const pool = poolForSlot(slotIndex).filter((tile) => tile.id !== solutionTile.id);
  const scored = pool.map((tile) => ({
    tile,
    rank: violationScore(tile, slotIndex, sound, sense, spark) * 10 + rng() * 4,
  }));
  scored.sort((a, b) => b.rank - a.rank);
  const distractors = scored.slice(0, OPTIONS_PER_SLOT - 1).map((entry) => entry.tile);
  return shuffle(rng, [solutionTile, ...distractors]);
}

function soundConstraintHolds(tile, slotIndex, sound) {
  if (sound.kind === 'allit') return tile.start === sound.letter;
  if (slotIndex === 1 || slotIndex === 4) return tile.ending === sound.ending;
  return true;
}

export function generateContract(rng, index) {
  for (let attempt = 0; attempt < 80; attempt += 1) {
    const solution = [null, null, null, null, null];
    let sound;
    if (rng() < 0.5) {
      const first = Math.floor(rng() * 5);
      let second = Math.floor(rng() * 5);
      if (second === first) second = (second + 1) % 5;
      const slots = [Math.min(first, second), Math.max(first, second)];
      const lettersA = new Map();
      for (const tile of poolForSlot(slots[0])) {
        if (!lettersA.has(tile.start)) lettersA.set(tile.start, []);
        lettersA.get(tile.start).push(tile);
      }
      const common = [];
      for (const tile of poolForSlot(slots[1])) {
        if (lettersA.has(tile.start) && !common.includes(tile.start)) common.push(tile.start);
      }
      if (common.length === 0) continue;
      const letter = pick(rng, common);
      solution[slots[0]] = pick(rng, lettersA.get(letter));
      solution[slots[1]] = pick(rng, poolForSlot(slots[1]).filter((tile) => tile.start === letter));
      sound = { kind: 'allit', slots, letter };
    } else {
      const actionTile = pick(rng, poolForSlot(1));
      const twistMatches = poolForSlot(4).filter((tile) => tile.ending === actionTile.ending);
      if (twistMatches.length === 0) continue;
      solution[1] = actionTile;
      solution[4] = pick(rng, twistMatches);
      sound = { kind: 'echo', slots: [1, 4], ending: actionTile.ending };
    }
    for (let slot = 0; slot < 5; slot += 1) {
      if (!solution[slot]) solution[slot] = pick(rng, poolForSlot(slot));
    }
    // Spark: aim for a mood at least four solution tiles share, swapping tiles where the
    // sound law allows it. The solution should be able to earn the bonus.
    let counts = moodCounts(solution);
    let targetMood = MOODS.reduce((best, mood) => (counts[mood] > counts[best] ? mood : best), MOODS[0]);
    if (counts[targetMood] < 4) {
      const freeSlots = shuffle(rng, [0, 1, 2, 3, 4].filter((slot) => !sound.slots.includes(slot)));
      for (const slot of freeSlots) {
        if (counts[targetMood] >= 4) break;
        if (solution[slot].mood === targetMood) continue;
        const candidates = poolForSlot(slot).filter((tile) => tile.mood === targetMood);
        if (candidates.length > 0) {
          solution[slot] = pick(rng, candidates);
          counts = moodCounts(solution);
        }
      }
    }
    if (counts[targetMood] < 4) {
      for (const slot of sound.slots) {
        if (counts[targetMood] >= 4) break;
        if (solution[slot].mood === targetMood) continue;
        const candidates = poolForSlot(slot).filter(
          (tile) => tile.mood === targetMood && soundConstraintHolds(tile, slot, sound),
        );
        if (candidates.length > 0) {
          solution[slot] = pick(rng, candidates);
          counts = moodCounts(solution);
        }
      }
    }
    if (counts[targetMood] < 4) continue;
    const spark = { mood: targetMood };
    // Sense law: two slots, preferring a pair that is not exactly the sound pair.
    const pairs = [];
    for (let a = 0; a < 5; a += 1) {
      for (let b = a + 1; b < 5; b += 1) pairs.push([a, b]);
    }
    const freshPairs = pairs.filter((pair) => !(pair[0] === sound.slots[0] && pair[1] === sound.slots[1]));
    const senseSlots = pick(rng, freshPairs.length > 0 ? freshPairs : pairs);
    const sense = {
      slots: senseSlots,
      tags: [
        rarestTagOf(solution[senseSlots[0]], poolForSlot(senseSlots[0])),
        rarestTagOf(solution[senseSlots[1]], poolForSlot(senseSlots[1])),
      ],
    };
    let contract = null;
    for (let rebuild = 0; rebuild < 10; rebuild += 1) {
      const options = solution.map((tile, slot) => buildOptions(rng, slot, tile, sound, sense, spark));
      contract = {
        index,
        sound,
        sense,
        spark,
        options,
        solutionIds: solution.map((tile) => tile.id),
      };
      const solutions = countSolutions(contract);
      if (solutions >= 1 && solutions <= 80) return contract;
      if (solutions > 80 && rebuild === 9 && solutions <= 200) return contract;
    }
  }
  return fallbackContract(index);
}

// A hand-checked contract used only if generation ever exhausts its retries: the example
// sentence tiles, alliteration on S, food + water sense, four cozy words for the spark.
function fallbackContract(index) {
  const rng = mulberry32(7 + index);
  const solution = [
    findTileByKey('who', 'sailor'),
    findTileByKey('action', 'polished'),
    findTileByKey('thing', 'spoon'),
    findTileByKey('place', 'harbor'),
    findTileByKey('twist', 'hummed'),
  ];
  const sound = { kind: 'allit', slots: [0, 2], letter: 'S' };
  const sense = { slots: [2, 3], tags: ['food', 'water'] };
  const spark = { mood: 'cozy' };
  const options = solution.map((tile, slot) => buildOptions(rng, slot, tile, sound, sense, spark));
  return { index, sound, sense, spark, options, solutionIds: solution.map((tile) => tile.id) };
}

export function evaluateSubmission(contract, selections) {
  const missing = [];
  selections.forEach((tile, slot) => {
    if (!tile) missing.push(slot);
  });
  const sound = contract.sound;
  let soundOk = false;
  let soundMsg;
  if (sound.kind === 'allit') {
    const [a, b] = sound.slots;
    const tileA = selections[a];
    const tileB = selections[b];
    if (tileA && tileB) {
      soundOk = tileA.start === tileB.start;
      soundMsg = soundOk
        ? 'Sound: ' + slotLabel(a) + ' (' + tileA.key + ') and ' + slotLabel(b) + ' (' + tileB.key + ') both start with ' + tileA.start + '.'
        : 'Sound: ' + slotLabel(a) + ' starts with ' + tileA.start + ', ' + slotLabel(b) + ' starts with ' + tileB.start + ' — they must match.';
    } else {
      soundMsg = 'Sound: ' + slotLabel(a) + ' and ' + slotLabel(b) + ' must start with the same letter.';
    }
  } else {
    const tileA = selections[1];
    const tileB = selections[4];
    if (tileA && tileB) {
      soundOk = tileA.ending === tileB.ending;
      soundMsg = soundOk
        ? 'Sound: "' + tileA.key + '" and "' + tileB.key + '" share the -' + tileA.ending + ' echo.'
        : 'Sound: ACTION ends -' + tileA.ending + ', TWIST ends -' + tileB.ending + ' — the echo must match.';
    } else {
      soundMsg = 'Sound: ACTION and TWIST must share the same ending echo.';
    }
  }
  const senseParts = [];
  let senseOk = true;
  const senseBadSlots = [];
  contract.sense.slots.forEach((slot, part) => {
    const tag = contract.sense.tags[part];
    const tile = selections[slot];
    if (!tile) {
      senseOk = false;
      senseBadSlots.push(slot);
      senseParts.push(slotLabel(slot) + ' is empty — it must count as ' + tag);
    } else if (tile.tags.includes(tag)) {
      senseParts.push(slotLabel(slot) + ' counts as ' + tag + ' (' + tile.key + ')');
    } else {
      senseOk = false;
      senseBadSlots.push(slot);
      senseParts.push(slotLabel(slot) + ' must count as ' + tag + ' — ' + tile.key + ' brings ' + tile.tags.join(', '));
    }
  });
  const senseMsg = 'Sense: ' + senseParts.join('. ') + '.';
  let sparkCount = 0;
  selections.forEach((tile) => {
    if (tile && tile.mood === contract.spark.mood) sparkCount += 1;
  });
  const sparkOk = missing.length === 0 && sparkCount >= 4;
  const sparkMsg = missing.length > 0
    ? 'Spark: fill every slot to chase the ' + contract.spark.mood + ' spark.'
    : sparkOk
      ? 'Spark: ' + sparkCount + ' ' + contract.spark.mood + ' words — +50 bonus.'
      : 'Spark: only ' + sparkCount + ' ' + contract.spark.mood + (sparkCount === 1 ? ' word' : ' words') + ' — 4 would earn +50.';
  const badSlots = new Set(missing);
  if (!soundOk) {
    sound.slots.forEach((slot) => {
      if (selections[slot] || missing.includes(slot)) badSlots.add(slot);
    });
  }
  senseBadSlots.forEach((slot) => badSlots.add(slot));
  return {
    pass: missing.length === 0 && soundOk && senseOk,
    missing,
    sound: { ok: soundOk, msg: soundMsg },
    sense: { ok: senseOk, msg: senseMsg },
    spark: { ok: sparkOk, count: sparkCount, msg: sparkMsg },
    badSlots: [...badSlots],
  };
}

// Live law status for the contract panel icons: 'ok', 'bad' or 'open' per law.
export function liveLawStatus(contract, selections) {
  const evaluation = evaluateSubmission(contract, selections);
  const soundFilled = contract.sound.slots.every((slot) => selections[slot]);
  const senseFilled = contract.sense.slots.every((slot) => selections[slot]);
  const sensePartialBad = contract.sense.slots.some((slot, part) => {
    const tile = selections[slot];
    return tile && !tile.tags.includes(contract.sense.tags[part]);
  });
  return {
    sound: evaluation.sound.ok ? 'ok' : soundFilled ? 'bad' : 'open',
    sense: evaluation.sense.ok ? 'ok' : senseFilled || sensePartialBad ? 'bad' : 'open',
    sparkCount: evaluation.spark.count,
    sparkOk: evaluation.spark.count >= 4,
  };
}

function* allCombinations(contract) {
  const total = Math.pow(OPTIONS_PER_SLOT, 5);
  for (let code = 0; code < total; code += 1) {
    let rest = code;
    const combo = [];
    for (let slot = 0; slot < 5; slot += 1) {
      combo.push(contract.options[slot][rest % OPTIONS_PER_SLOT]);
      rest = Math.floor(rest / OPTIONS_PER_SLOT);
    }
    yield combo;
  }
}

export function countSolutions(contract) {
  let count = 0;
  for (const combo of allCombinations(contract)) {
    if (evaluateSubmission(contract, combo).pass) count += 1;
  }
  return count;
}

export function findSolution(contract, options) {
  const requireSpark = Boolean(options && options.spark);
  let fallback = null;
  for (const combo of allCombinations(contract)) {
    const evaluation = evaluateSubmission(contract, combo);
    if (!evaluation.pass) continue;
    if (evaluation.spark.ok) return combo;
    if (!fallback) fallback = combo;
    if (!requireSpark) return combo;
  }
  return fallback;
}

export function buildSentenceText(selections) {
  const parts = selections.map((tile) => (tile ? tile.text : '_____'));
  return parts.join(' ') + '.';
}

export function createRun(seed, mode, dateStr) {
  const rng = mulberry32(seed);
  const contracts = [];
  for (let i = 0; i < CONTRACTS_PER_RUN; i += 1) contracts.push(generateContract(rng, i));
  return {
    mode,
    seed,
    dateStr,
    contracts,
    index: 0,
    score: 0,
    hearts: START_HEARTS,
    hintsLeft: HINTS_PER_RUN,
    streak: 0,
    bestStreak: 0,
    attempts: 0,
    selections: [null, null, null, null, null],
    activeSlot: 0,
    feedback: null,
    notice: '',
    lastGain: null,
    results: [],
    contractsPassed: 0,
    timeLeftRun: RUN_SECONDS,
    timeLeftContract: CONTRACT_SECONDS,
    finished: false,
    won: false,
    loseReason: '',
    hintSlot: -1,
    hintMsg: '',
    recorded: false,
  };
}

export function currentContract(run) {
  return run.contracts[run.index];
}

export function selectTile(run, slotIndex, tileId) {
  if (run.finished && run.feedback && run.feedback.pass) return false;
  if (run.feedback && run.feedback.pass) return false;
  const tile = currentContract(run).options[slotIndex].find((option) => option.id === tileId);
  if (!tile) return false;
  run.selections[slotIndex] = tile;
  run.activeSlot = slotIndex;
  run.notice = '';
  if (run.feedback && !run.feedback.pass) {
    run.feedback.badSlots = run.feedback.badSlots.filter((slot) => slot !== slotIndex);
  }
  if (run.hintSlot === slotIndex) run.hintSlot = -1;
  return true;
}

export function contractTimeBonus(run) {
  return Math.min(30, Math.max(0, Math.floor(run.timeLeftContract)));
}

export function submitSelection(run) {
  const contract = currentContract(run);
  const evaluation = evaluateSubmission(contract, run.selections);
  if (evaluation.missing.length > 0) {
    const names = evaluation.missing.map((slot) => slotLabel(slot)).join(' and ');
    run.notice = 'Pick a tile for ' + names + ' first — an unfinished sentence costs no heart.';
    return { type: 'incomplete', evaluation };
  }
  run.attempts += 1;
  run.feedback = evaluation;
  run.notice = '';
  run.hintSlot = -1;
  run.hintMsg = '';
  if (evaluation.pass) {
    const firstTry = run.attempts === 1;
    run.streak = firstTry ? run.streak + 1 : 0;
    run.bestStreak = Math.max(run.bestStreak, run.streak);
    const parts = {
      base: 100,
      firstTry: firstTry ? 25 : 0,
      spark: evaluation.spark.ok ? 50 : 0,
      streak: Math.min(run.streak * 10, 50),
      time: contractTimeBonus(run),
    };
    const gain = parts.base + parts.firstTry + parts.spark + parts.streak + parts.time;
    run.score += gain;
    run.lastGain = { gain, parts, firstTry };
    run.results.push({
      index: run.index,
      sentence: buildSentenceText(run.selections),
      gain,
      parts,
      firstTry,
      spark: evaluation.spark.ok,
    });
    run.contractsPassed += 1;
    if (run.contractsPassed >= CONTRACTS_PER_RUN) {
      run.finished = true;
      run.won = true;
    }
    return { type: 'pass', evaluation, gain, parts };
  }
  run.hearts -= 1;
  run.streak = 0;
  run.lastGain = null;
  if (run.hearts <= 0) {
    run.hearts = 0;
    run.finished = true;
    run.won = false;
    run.loseReason = 'hearts';
  }
  return { type: 'fail', evaluation };
}

export function advanceContract(run) {
  if (run.finished) return false;
  run.index += 1;
  run.selections = [null, null, null, null, null];
  run.activeSlot = 0;
  run.attempts = 0;
  run.feedback = null;
  run.notice = '';
  run.lastGain = null;
  run.timeLeftContract = CONTRACT_SECONDS;
  run.hintSlot = -1;
  run.hintMsg = '';
  return true;
}

function hintTextForSlot(run, slotIndex) {
  const contract = currentContract(run);
  const selections = run.selections;
  const lines = [];
  const sound = contract.sound;
  if (sound.slots.includes(slotIndex)) {
    const other = sound.slots[0] === slotIndex ? sound.slots[1] : sound.slots[0];
    if (sound.kind === 'allit') {
      lines.push(selections[other]
        ? slotLabel(slotIndex) + ' must start with ' + selections[other].start + ' to match ' + slotLabel(other) + ' (' + selections[other].key + ').'
        : slotLabel(slotIndex) + ' pairs with ' + slotLabel(other) + ' — they must share a starting letter.');
    } else {
      lines.push(selections[other]
        ? slotLabel(slotIndex) + ' must echo -' + selections[other].ending + ' to match ' + slotLabel(other) + ' (' + selections[other].key + ').'
        : 'ACTION and TWIST must share an ending echo — match their -ending chips.');
    }
  }
  const sensePart = contract.sense.slots.indexOf(slotIndex);
  if (sensePart >= 0) {
    lines.push(slotLabel(slotIndex) + ' must count as ' + contract.sense.tags[sensePart] + ' — look for that meaning chip.');
  }
  if (lines.length === 0) {
    lines.push(slotLabel(slotIndex) + ' is free of both laws — a ' + contract.spark.mood + ' word would chase the spark.');
  }
  return lines.join(' ');
}

export function useHint(run) {
  if (run.hintsLeft <= 0) return { ok: false, msg: 'No hints left in this run.' };
  const contract = currentContract(run);
  const evaluation = evaluateSubmission(contract, run.selections);
  if (evaluation.pass) {
    return { ok: false, msg: 'This sentence already satisfies both laws — press Submit!' };
  }
  let slot = -1;
  if (evaluation.missing.length > 0) {
    slot = evaluation.missing[0];
  } else {
    const senseBad = contract.sense.slots.find((senseSlot, part) => {
      const tile = run.selections[senseSlot];
      return tile && !tile.tags.includes(contract.sense.tags[part]);
    });
    slot = senseBad !== undefined ? senseBad : contract.sound.slots[1];
  }
  run.hintsLeft -= 1;
  run.score = Math.max(0, run.score - HINT_COST);
  run.hintSlot = slot;
  run.hintMsg = 'Hint: ' + hintTextForSlot(run, slot);
  run.activeSlot = slot;
  return { ok: true, slot, msg: run.hintMsg };
}

export function tickRun(run, dtSeconds) {
  if (run.finished) return;
  run.timeLeftRun -= dtSeconds;
  run.timeLeftContract = Math.max(0, run.timeLeftContract - dtSeconds);
  if (run.timeLeftRun <= 0) {
    run.timeLeftRun = 0;
    run.finished = true;
    run.won = false;
    run.loseReason = 'time';
  }
}

export { SLOTS, MOODS };
