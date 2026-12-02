import crypto from "node:crypto";
import { wheels, primaryWheelIds } from "./wheelConfig.js";
import { conditionalWheels } from "./conditionalConfig.js";
import { Wheel } from "./models.js";
import { getAdjustedWheelOptions, getRacialInfluence } from "./raceProbabilities.js";

const raceSubtypeWheelByRace = {
  Elf: "elfType",
  Dragonborn: "dragonType",
  Elemental: "elementType",
  Devil: "devilEmotion",
  Vampire: "vampireType",
  Werewolf: "werewolfType"
};

export function ensureRaceSubtypeWheel(session, race) {
  const wheelId = raceSubtypeWheelByRace[race];
  if (!wheelId || session.pendingWheels.some(item => item.wheelId === wheelId)) return;
  session.pendingWheels.unshift({
    wheelId,
    required: true,
    spinType: "conditional",
    reason: `${race} racial subtype`
  });
}

export function weightedSpin(options, equal = false) {
  const enabled = (options || []).filter(item => item.enabled !== false);
  if (!enabled.length) throw new Error("Wheel has no enabled options");
  if (equal) {
    return enabled[crypto.randomInt(enabled.length)];
  }
  const weights = enabled.map(item => {
    const weight = Number(item.weight);
    return Number.isFinite(weight) ? Math.max(0, weight) : 0;
  });
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  if (!total) return enabled[crypto.randomInt(enabled.length)];
  const integerWeights = weights.every(Number.isSafeInteger);
  let roll = integerWeights && total < 2 ** 48
    ? crypto.randomInt(total)
    : (crypto.randomInt(0x100000000) / 0x100000000) * total;
  for (let index = 0; index < enabled.length; index++) {
    roll -= weights[index];
    if (roll < 0) return enabled[index];
  }
  return enabled[enabled.length - 1];
}

export async function getWheel(wheelId) {
  const stored = await Wheel.findOne({ wheelId, enabled: true }).lean();
  if (stored) return stored;
  return [...wheels, ...conditionalWheels].find(wheel => wheel.wheelId === wheelId);
}

export function addTriggeredWheels(session, option, wheelId) {
  const pending = session.pendingWheels;
  for (const trigger of option.triggers || []) {
    const key = `${wheelId}:${option.name}:${trigger.wheelId}`;
    if (session.triggerKeys?.includes(key)) continue;
    session.triggerKeys ||= [];
    session.triggerKeys.push(key);
    const count = trigger.count || 1;
    for (let i = 0; i < count; i++) pending.push({ wheelId: trigger.wheelId, required: trigger.required !== false, spinType: "conditional", reason: `${option.name} unlocked ${trigger.wheelId}` });
  }
}

export async function getNextWheel(session) {
  if (session.pendingWheels.length) return session.pendingWheels.shift();
  const completed = new Set(session.completedSpins.map(spin => spin.wheelId));
  for (const wheelId of primaryWheelIds) {
    if (!completed.has(wheelId) && !(wheelId === "weaponMastery" && session.generatedResults.weapon === "No Weapon") && !(wheelId === "weaponEnchantment" && session.generatedResults.weapon === "No Weapon")) {
      return { wheelId, required: true, reason: "Primary generation sequence" };
    }
  }
  return null;
}

export async function previewNextWheel(session) {
  const previewSession = {
    pendingWheels: [...(session.pendingWheels || [])],
    completedSpins: [...(session.completedSpins || [])],
    generatedResults: { ...(session.generatedResults || {}) }
  };
  while (true) {
    const next = await getNextWheel(previewSession);
    if (!next) return null;
    const wheel = await getWheel(next.wheelId);
    if (wheel) {
      return {
        wheelId: wheel.wheelId,
        name: wheel.name,
        options: getAdjustedWheelOptions(wheel, previewSession),
        racialInfluence: getRacialInfluence(previewSession)
      };
    }
    previewSession.completedSpins.push({ wheelId: next.wheelId });
  }
}

export async function performSpin(session) {
  let next = await getNextWheel(session);
  if (!next) return null;
  const wheel = await getWheel(next.wheelId);
  if (!wheel) {
    session.completedSpins.push({ wheelId: next.wheelId, name: next.wheelId, result: "Skipped", skipped: true });
    return performSpin(session);
  }
  const probabilityDistribution = getAdjustedWheelOptions(wheel, session);
  const racialInfluence = getRacialInfluence(session);
  const selected = weightedSpin(probabilityDistribution);
  const totalWeight = probabilityDistribution.reduce((sum, item) => sum + item.weight, 0);
  const selectedIndex = probabilityDistribution.indexOf(selected);
  const probability = selected.probability;
  const rngValue = crypto.randomBytes(8).toString("hex");
  let selectedWeightStart = 0;
  for (let i = 0; i < selectedIndex; i++) {
    selectedWeightStart += probabilityDistribution[i].weight;
  }
  const selectedWeight = selected.weight;
  const segmentIndex = selectedIndex;
  const segmentStartAngle = totalWeight ? (selectedWeightStart / totalWeight) * 360 : 0;
  const segmentSizeAngle = totalWeight ? (selectedWeight / totalWeight) * 360 : 360;
  const segmentCenterAngle = segmentStartAngle + segmentSizeAngle / 2;
  const finalRotationAngle = (270 - segmentCenterAngle) % 360;

  if (next.wheelId === "mageRank" && selected.name === "Lich") {
    session.pendingWheels.unshift({ wheelId: "lichPower", required: true, spinType: "conditional", reason: "Lich mage rank" });
  }
  if (next.wheelId === "ninjaRank" && selected.name === "Shadow") {
    session.pendingWheels.unshift({ wheelId: "stealthSkill", required: true, reason: "Shadow stealth rank" });
  }
  if (next.wheelId === "mount" && selected.name === "Drake") {
    session.pendingWheels.unshift({ wheelId: "dragonType", required: true, reason: "Drake mount" });
  }

  session.completedSpins.push({
    spinNumber: session.completedSpins.length + 1,
    wheelId: next.wheelId,
    name: wheel.name,
    result: selected.name,
    selectedOptionId: selected.id || "",
    option: selected,
    weight: Number(selected.weight) || 0,
    baseWeight: selected.baseWeight,
    racialMultiplier: selected.racialMultiplier,
    totalWheelWeight: totalWeight,
    probability,
    probabilityDistribution: probabilityDistribution.map(item => ({ ...item })),
    racialInfluence,
    rngValue,
    timestamp: new Date().toISOString(),
    spinType: next.spinType || (next.required ? "primary" : "conditional"),
    triggeredBy: next.reason || null,
    unlockedWheels: (selected.triggers || []).map(trigger => trigger.wheelId)
  });
  session.generatedResults[next.wheelId] = selected.name;
  addTriggeredWheels(session, selected, next.wheelId);
  if (next.wheelId === "race") ensureRaceSubtypeWheel(session, selected.name);

  if (next.wheelId === "extraPower") {
    const count = Number(session.generatedResults.extraPowerCount || 0) + 1;
    session.generatedResults.extraPowerCount = count;
    session.pendingWheels.unshift({ wheelId: "powerMastery", required: true, reason: `${selected.name} unlocked Power Mastery` });
    if (count < 3) session.pendingWheels.unshift({ wheelId: "extraPower", required: true, reason: "Additional extra power" });
  }

  if (next.wheelId === "race") session.generatedResults.race = selected.name;
  if (next.wheelId === "alignment") session.generatedResults.role = selected.name;
  if (next.wheelId === "weapon") session.generatedResults.weapon = selected.name;

  session.pendingWheels = session.pendingWheels.filter((item, index, all) => {
    if (!item.reason) return true;
    return all.findIndex(x => x.wheelId === item.wheelId && x.reason === item.reason) === index;
  });
  session.markModified("pendingWheels");
  session.markModified("generatedResults");
  session.markModified("completedSpins");
  session.currentStage = wheel.name;
  return {
    wheel,
    selected,
    next,
    selectedOptionId: selected.id || "",
    selectedSegmentIndex: segmentIndex,
    segmentStartAngle,
    segmentSizeAngle,
    finalRotationAngle,
    wheelConfigurationSnapshot: {
      wheelId: wheel.wheelId,
      name: wheel.name,
      options: probabilityDistribution.map(item => ({ ...item })),
      racialInfluence
    },
    racialInfluence
  };
}
