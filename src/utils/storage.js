// Seeded baseline data representing realistic prior participants
// Based on published research findings
const SEEDS = {
  anchoring: {
    high: Array.from({ length: 42 }, (_, i) => ({
      anchor: 'high',
      guess: Math.round(38000 + Math.random() * 22000 + i * 200),
    })),
    low: Array.from({ length: 38 }, (_, i) => ({
      anchor: 'low',
      guess: Math.round(14000 + Math.random() * 18000 + i * 150),
    })),
  },
  lossAversion: {
    gain: { A: 68, B: 32 },   // % choosing safe vs risky in gain frame
    loss: { A: 24, B: 76 },   // % choosing safe vs risky in loss frame
  },
  defaultEffect: {
    optIn: { opted: 31, total: 100 },    // 31% opt in when unchecked by default
    optOut: { opted: 86, total: 100 },   // 86% stay opted in when checked by default
  },
};

function initSeeds() {
  if (!localStorage.getItem('nudgelab_seeded')) {
    localStorage.setItem('nudgelab_anchoring', JSON.stringify(SEEDS.anchoring));
    localStorage.setItem('nudgelab_loss', JSON.stringify(SEEDS.lossAversion));
    localStorage.setItem('nudgelab_default', JSON.stringify(SEEDS.defaultEffect));
    localStorage.setItem('nudgelab_seeded', '1');
  }
}

export function getAnchoringData() {
  initSeeds();
  try {
    return JSON.parse(localStorage.getItem('nudgelab_anchoring')) || SEEDS.anchoring;
  } catch {
    return SEEDS.anchoring;
  }
}

export function addAnchoringResponse(anchor, guess) {
  const data = getAnchoringData();
  data[anchor].push({ anchor, guess });
  localStorage.setItem('nudgelab_anchoring', JSON.stringify(data));
}

export function getLossData() {
  initSeeds();
  try {
    return JSON.parse(localStorage.getItem('nudgelab_loss')) || SEEDS.lossAversion;
  } catch {
    return SEEDS.lossAversion;
  }
}

export function addLossResponse(frame, choice) {
  const data = getLossData();
  data[frame][choice] = (data[frame][choice] || 0) + 1;
  localStorage.setItem('nudgelab_loss', JSON.stringify(data));
}

export function getDefaultData() {
  initSeeds();
  try {
    return JSON.parse(localStorage.getItem('nudgelab_default')) || SEEDS.defaultEffect;
  } catch {
    return SEEDS.defaultEffect;
  }
}

export function addDefaultResponse(condition, opted) {
  const data = getDefaultData();
  data[condition].total += 1;
  if (opted) data[condition].opted += 1;
  localStorage.setItem('nudgelab_default', JSON.stringify(data));
}

export function getAnchoringAverages() {
  const data = getAnchoringData();
  const avg = (arr) => arr.length ? Math.round(arr.reduce((s, r) => s + r.guess, 0) / arr.length) : 0;
  return {
    high: avg(data.high),
    low: avg(data.low),
    highCount: data.high.length,
    lowCount: data.low.length,
  };
}
