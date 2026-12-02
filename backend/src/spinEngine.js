import crypto from "node:crypto";
import { wheels, primaryWheelIds } from "./wheelConfig.js";
import { conditionalWheels } from "./conditionalConfig.js";
import { Wheel } from "./models.js";

export function weightedSpin(options, equal = false) {
  const enabled = (options || []).filter(item => item.enabled !== false);
  if (!enabled.length) throw new Error("Wheel has no enabled options");
  options = enabled;
  if (equal) {
    const index = crypto.randomInt(options.length);
    return options[index];
  }
  const total = options.reduce((sum, item) => sum + Math.max(0, Number(item.weight) || 0), 0);
  let roll = crypto.randomInt(Math.max(1, total));
  for (const item of options) {
    roll -= Math.max(0, Number(item.weight) || 0);
    if (roll < 0) return item;
  }
  return options[0];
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

export async function performSpin(session) {
  let next = await getNextWheel(session);
  if (!next) return null;
  const wheel = await getWheel(next.wheelId);
  if (!wheel) {
    session.completedSpins.push({ wheelId: next.wheelId, name: next.wheelId, result: "Skipped", skipped: true });
    return performSpin(session);
  }
  let selected = weightedSpin(wheel.options, wheel.configuration?.equalProbability);
  const enabledOptions = wheel.options.filter(item => item.enabled !== false);
  const totalWeight = enabledOptions.reduce((sum, item) => sum + Math.max(0, Number(item.weight) || 0), 0);
  const selectedIndex = enabledOptions.findIndex(item => item.name === selected.name);
  const probability = totalWeight ? ((Number(selected.weight) || 0) / totalWeight) * 100 : 0;
  const rngValue = crypto.randomBytes(8).toString("hex");
  let selectedWeightStart = 0;
  for (let i = 0; i < selectedIndex; i++) {
    selectedWeightStart += Math.max(0, Number(enabledOptions[i].weight) || 0);
  }
  const selectedWeight = Math.max(0, Number(selected.weight) || 0);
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
    totalWheelWeight: totalWeight,
    probability,
    rngValue,
    timestamp: new Date().toISOString(),
    spinType: next.spinType || (next.required ? "primary" : "conditional"),
    triggeredBy: next.reason || null,
    unlockedWheels: (selected.triggers || []).map(trigger => trigger.wheelId)
  });
  session.generatedResults[next.wheelId] = selected.name;
  addTriggeredWheels(session, selected, next.wheelId);

  if (next.wheelId === "extraPower") {
    const count = Number(session.generatedResults.extraPowerCount || 0) + 1;
    session.generatedResults.extraPowerCount = count;
    session.pendingWheels.unshift({ wheelId: "powerMastery", required: true, reason: `${selected.name} unlocked Power Mastery` });
    if (count < 3) session.pendingWheels.unshift({ wheelId: "extraPower", required: true, reason: "Additional extra power" });
  }

  if (next.wheelId === "race") session.generatedResults.race = selected.name;
  if (next.wheelId === "race") {
    const subtypeWheel = ["Elemental","Devil","Vampire","Werewolf","Dragonborn"].includes(selected.name);
    if (subtypeWheel) session.generatedResults.subrace = session.generatedResults[selected.name] || null;
  }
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
      options: enabledOptions.map(item => ({ ...item, probability: totalWeight ? ((Number(item.weight) || 0) / totalWeight) * 100 : 0 }))
    }
  };
}
