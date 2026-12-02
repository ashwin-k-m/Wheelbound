import assert from "node:assert/strict";
import test from "node:test";
import { conditionalWheels } from "../src/conditionalConfig.js";
import { wheels } from "../src/wheelConfig.js";
import { getAdjustedWheelOptions, getRacialInfluence, raceProbabilityProfiles, racialProbabilityBounds } from "../src/raceProbabilities.js";
import { ensureRaceSubtypeWheel, weightedSpin } from "../src/spinEngine.js";

const SIMULATIONS = 10_000;

function wheelById(wheelId) {
  return [...wheels, ...conditionalWheels].find(wheel => wheel.wheelId === wheelId);
}

function sessionFor(race, subtypeWheel, subtype) {
  return {
    generatedResults: {
      race,
      ...(subtypeWheel ? { [subtypeWheel]: subtype } : {})
    }
  };
}

function simulate(wheel, session, valueFor) {
  const options = getAdjustedWheelOptions(wheel, session);
  const counts = new Map(options.map(option => [option.name, 0]));
  let score = 0;
  for (let spin = 0; spin < SIMULATIONS; spin++) {
    const selected = weightedSpin(options);
    counts.set(selected.name, counts.get(selected.name) + 1);
    if (valueFor) score += valueFor(selected, options.indexOf(selected), options.length);
  }
  for (const option of options) {
    const expected = option.probability / 100;
    const observed = counts.get(option.name) / SIMULATIONS;
    const tolerance = Math.max(0.0035, 5 * Math.sqrt(expected * (1 - expected) / SIMULATIONS));
    assert.ok(
      Math.abs(observed - expected) <= tolerance,
      `${option.name}: observed ${(observed * 100).toFixed(2)}% differs from expected ${option.probability.toFixed(2)}%`
    );
  }
  return {
    options,
    counts,
    mean: valueFor ? score / SIMULATIONS : null
  };
}

function assertNormalized(options) {
  const total = options.reduce((sum, option) => sum + option.probability, 0);
  assert.ok(Math.abs(total - 100) < 1e-8, `expected probabilities to sum to 100, got ${total}`);
  for (const option of options) {
    assert.ok(option.racialMultiplier >= racialProbabilityBounds.min);
    assert.ok(option.racialMultiplier <= racialProbabilityBounds.max);
  }
}

function normalizedTier(_selected, index, length) {
  return length > 1 ? index / (length - 1) : 0;
}

test("racial configuration covers every built-in race", () => {
  const races = wheelById("race").options.map(option => option.name);
  assert.deepEqual(races.filter(race => !raceProbabilityProfiles[race]), []);
});

test("all race and subtype distributions normalize across built-in wheels", () => {
  const subtypeContexts = [
    ["Elf", "elfType", "High Elf"], ["Elf", "elfType", "Shadow Elf"], ["Elf", "elfType", "Wood Elf"], ["Elf", "elfType", "Sea Elf"],
    ...["Flame", "Fire", "Storm", "Frost", "Ice", "Void", "Celestial", "Ancient"].map(subtype => ["Dragonborn", "dragonType", subtype]),
    ...["Fire", "Water", "Earth", "Wind", "Lightning", "Ice", "Light", "Darkness"].map(subtype => ["Elemental", "elementType", subtype]),
    ...["Despair", "Jealousy", "Fear", "Hatred", "Disgust"].map(subtype => ["Devil", "devilEmotion", subtype]),
    ...["Bloodbound", "Ancient", "Shadowblood", "Solarborn", "Royalline"].map(subtype => ["Vampire", "vampireType", subtype]),
    ...["Lunar", "Feral", "Alpha", "Eldritch", "Primal"].map(subtype => ["Werewolf", "werewolfType", subtype])
  ];
  const contexts = [
    ...Object.keys(raceProbabilityProfiles).map(race => sessionFor(race)),
    ...subtypeContexts.map(([race, wheelId, subtype]) => sessionFor(race, wheelId, subtype))
  ];
  for (const context of contexts) {
    for (const wheel of [...wheels, ...conditionalWheels]) {
      const options = getAdjustedWheelOptions(wheel, context);
      if (options.length) assertNormalized(options);
    }
  }
});

test("Human and Orc Strength simulations preserve distinct normalized distributions", () => {
  const wheel = wheelById("strength");
  const human = simulate(wheel, sessionFor("Human"), normalizedTier);
  const orc = simulate(wheel, sessionFor("Orc"), normalizedTier);
  assertNormalized(human.options);
  assertNormalized(orc.options);
  assert.ok(orc.mean > human.mean + 0.08, `Orc mean tier ${orc.mean} should exceed Human ${human.mean}`);
});

test("Elf and Giant Speed simulations favor different outcomes", () => {
  const wheel = wheelById("speed");
  const elf = simulate(wheel, sessionFor("Elf"), normalizedTier);
  const giant = simulate(wheel, sessionFor("Giant"), normalizedTier);
  assertNormalized(elf.options);
  assertNormalized(giant.options);
  assert.ok(elf.mean > giant.mean + 0.1, `Elf mean tier ${elf.mean} should exceed Giant ${giant.mean}`);
});

test("Dwarf and Elf Weapon Mastery simulations reflect their configured strengths", () => {
  const wheel = wheelById("weaponMastery");
  const dwarf = simulate(wheel, sessionFor("Dwarf"), normalizedTier);
  const elf = simulate(wheel, sessionFor("Elf"), normalizedTier);
  assertNormalized(dwarf.options);
  assertNormalized(elf.options);
  assert.ok(dwarf.mean > elf.mean + 0.015, `Dwarf mean tier ${dwarf.mean} should exceed Elf ${elf.mean}`);
});

test("Vampire regeneration odds exceed Human odds in 10,000-spin simulations", () => {
  const wheel = wheelById("extraPower");
  const human = simulate(wheel, sessionFor("Human"));
  const vampire = simulate(wheel, sessionFor("Vampire"));
  assertNormalized(human.options);
  assertNormalized(vampire.options);
  const humanProbability = human.options.find(option => option.name === "Regeneration").probability;
  const vampireProbability = vampire.options.find(option => option.name === "Regeneration").probability;
  assert.ok(vampireProbability > humanProbability * 2);
  assert.ok(vampire.counts.get("Regeneration") > human.counts.get("Regeneration"));
});

test("Dragonborn subtypes favor matching elemental powers in 10,000-spin simulations", () => {
  const wheel = wheelById("extraPower");
  const flame = simulate(wheel, sessionFor("Dragonborn", "dragonType", "Flame"));
  const frost = simulate(wheel, sessionFor("Dragonborn", "dragonType", "Frost"));
  assertNormalized(flame.options);
  assertNormalized(frost.options);
  const flameFire = flame.options.find(option => option.name === "Fire Manipulation");
  const frostFire = frost.options.find(option => option.name === "Fire Manipulation");
  const flameIce = flame.options.find(option => option.name === "Ice Manipulation");
  const frostIce = frost.options.find(option => option.name === "Ice Manipulation");
  assert.ok(flameFire.probability > frostFire.probability * 2);
  assert.ok(frostIce.probability > flameIce.probability * 2);
  assert.ok(flame.counts.get("Fire Manipulation") > frost.counts.get("Fire Manipulation"));
  assert.ok(frost.counts.get("Ice Manipulation") > flame.counts.get("Ice Manipulation"));
});

test("disabled options are omitted and racial notices reflect subtype context", () => {
  const options = getAdjustedWheelOptions({
    wheelId: "strength",
    options: [
      { name: "Enabled", weight: 5, enabled: true },
      { name: "Disabled", weight: 500, enabled: false }
    ]
  }, sessionFor("Orc"));
  assert.deepEqual(options.map(option => option.name), ["Enabled"]);
  assertNormalized(options);
  assert.match(getRacialInfluence(sessionFor("Elf", "elfType", "Shadow Elf")).message, /Shadow Elf subtype/);
});

test("legacy race options still queue every subtype wheel exactly once", () => {
  const raceSubtypes = {
    Elf: "elfType",
    Dragonborn: "dragonType",
    Elemental: "elementType",
    Devil: "devilEmotion",
    Vampire: "vampireType",
    Werewolf: "werewolfType"
  };
  for (const [race, wheelId] of Object.entries(raceSubtypes)) {
    const session = { pendingWheels: [] };
    ensureRaceSubtypeWheel(session, race);
    ensureRaceSubtypeWheel(session, race);
    assert.deepEqual(session.pendingWheels.map(wheel => wheel.wheelId), [wheelId]);
    assert.ok(wheelById(wheelId), `expected ${race} subtype wheel ${wheelId}`);
  }
});
