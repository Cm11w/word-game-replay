// The screenshot scenes behind ?shot=start|play|feedback|end&seed=1. Each scene builds a
// real run with the engine and plays it forward with the same functions a player triggers
// (selectTile, submitSelection, advanceContract), so every frame is a state the game itself
// can reach: the play scene signs contract 1 and starts contract 2, the feedback scene
// submits a sentence that breaks the Sound law, and the end scene signs all six contracts.

import {
  createRun,
  currentContract,
  findSolution,
  selectTile,
  submitSelection,
  advanceContract,
  evaluateSubmission,
} from './engine.js';

export const SHOT_DATE = '2026-12-03';

function solveCurrentContract(run, contractSecondsLeft) {
  const contract = currentContract(run);
  const solution = findSolution(contract, { spark: true }) || findSolution(contract);
  run.timeLeftContract = contractSecondsLeft;
  solution.forEach((tile, slot) => selectTile(run, slot, tile.id));
  return submitSelection(run);
}

// A full sentence that fails the Sound law while passing Sense when one exists, so the
// feedback frame shows a red ✗ and a green ✓ side by side.
function findFailingCombo(contract) {
  let anyFail = null;
  let senseFail = null;
  for (let code = 0; code < 1024; code += 1) {
    let rest = code;
    const combo = [];
    for (let slot = 0; slot < 5; slot += 1) {
      combo.push(contract.options[slot][rest % 4]);
      rest = Math.floor(rest / 4);
    }
    const evaluation = evaluateSubmission(contract, combo);
    if (evaluation.pass) continue;
    if (!evaluation.sound.ok && evaluation.sense.ok) return combo;
    if (!senseFail && evaluation.sound.ok && !evaluation.sense.ok) senseFail = combo;
    if (!anyFail) anyFail = combo;
  }
  return senseFail || anyFail;
}

export function stageShot(name, seed) {
  const run = createRun(seed, 'daily', SHOT_DATE);
  const best = { score: 812, streak: 4, dailyDoneDate: '' };
  if (name === 'play') {
    solveCurrentContract(run, 42);
    advanceContract(run);
    const contract = currentContract(run);
    const solution = findSolution(contract, { spark: true }) || findSolution(contract);
    [0, 1, 2, 3, 4].forEach((slot) => selectTile(run, slot, solution[slot].id));
    run.activeSlot = 4;
    run.timeLeftRun = 277;
    run.timeLeftContract = 41;
    return { screen: 'play', run, best };
  }
  if (name === 'feedback') {
    const combo = findFailingCombo(currentContract(run));
    combo.forEach((tile, slot) => selectTile(run, slot, tile.id));
    submitSelection(run);
    run.timeLeftRun = 331;
    run.timeLeftContract = 47;
    run.activeSlot = 2;
    return { screen: 'play', run, best };
  }
  if (name === 'end') {
    const contractTimes = [42, 38, 45, 30, 51, 27];
    for (let i = 0; i < 6; i += 1) {
      solveCurrentContract(run, contractTimes[i]);
      if (i < 5) advanceContract(run);
    }
    run.timeLeftRun = 148;
    return {
      screen: 'end',
      run,
      best: { score: Math.max(best.score, run.score), streak: Math.max(best.streak, run.bestStreak), dailyDoneDate: SHOT_DATE },
    };
  }
  return { screen: 'start', run, best };
}
