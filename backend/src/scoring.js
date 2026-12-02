const rarityLevels = ["Common","Uncommon","Rare","Epic","Legendary","Mythical","Divine","Transcendent","Celestial","Absolute"];

const rarityScores = {
  Common: 8, Uncommon: 18, Rare: 32, Epic: 48, Legendary: 68,
  Mythical: 82, Divine: 90, Transcendent: 95, Celestial: 98, Absolute: 100
};

const statMap = {
  strength: { Feeble:5, Weak:10, Average:20, Strong:35, "Peak Human":50, Superhuman:65, Monstrous:82, Godlike:95, Boundless:100 },
  speed: { Immobile:0, "Very Slow":5, Slow:10, Average:20, Fast:40, Supersonic:65, Hypersonic:75, Lightspeed:90, "Faster Than Light":95, Immeasurable:98, Omnipresent:100 },
  durability: { Fragile:5, Weak:10, Average:20, Durable:45, Superhuman:65, Indestructible:85, Immortal:92, Invulnerable:98, Boundless:100 },
  iq: { Animalistic:5, "Below Average":15, Average:30, Intelligent:55, Genius:75, "Super Genius":85, Extraordinary:95, Omniscient:100 },
  fighting: { Untrained:5, Beginner:20, Amateur:35, Skilled:50, Expert:70, Master:82, Grandmaster:92, "Legendary Fighter":100 }
};

export function normalizeTier(category, tier) {
  return statMap[category]?.[tier] ?? 20;
}

export function calculateRarity(profile) {
  const values = [
    rarityScores[profile.raceRarity] || 8,
    rarityScores[profile.archetypeRarity] || 8,
    rarityScores[profile.weaponRarity] || 8,
    rarityScores[profile.apexRarity] || 8
  ];
  const statAverage = ["strength","speed","durability","iq","fighting"].reduce((sum,key) => sum + normalizeTier(key, profile[key]), 0) / 5;
  const powers = (profile.powers || []).length;
  const extraPowerBonus = Math.min(18, Math.sqrt(powers) * 7);
  const weaknessPenalty = profile.weakness && profile.weakness !== "No Weakness" ? 8 : 0;
  const chaosBonus = { Strong:4, Powerful:7, Extreme:10, Transcendent:14, Boundless:18 }[profile.chaosForce] || 0;
  const weighted = values[0]*.18 + values[1]*.22 + values[2]*.12 + values[3]*.18 + statAverage*.16 + extraPowerBonus*.14;
  const score = Math.max(0, Math.min(100, Math.round(weighted - weaknessPenalty + chaosBonus)));
  const thresholds = [
    [20,"Common"],[35,"Uncommon"],[50,"Rare"],[65,"Epic"],[75,"Legendary"],
    [85,"Mythical"],[92,"Divine"],[97,"Transcendent"],[100,"Celestial"]
  ];
  let rarity = "Absolute";
  for (const [threshold,label] of thresholds) {
    if (score < threshold) { rarity = label; break; }
  }
  return { score, rarity };
}

export function calculatePower(profile) {
  const breakdown = {};
  breakdown.strength = normalizeTier("strength", profile.strength) * 150 / 100;
  breakdown.speed = normalizeTier("speed", profile.speed) * 150 / 100;
  breakdown.durability = normalizeTier("durability", profile.durability) * 150 / 100;
  breakdown.iq = normalizeTier("iq", profile.iq) * 100 / 100;
  breakdown.fighting = normalizeTier("fighting", profile.fighting) * 150 / 100;
  breakdown.weapon = Math.min(100, (rarityScores[profile.weaponRarity] || 8) * 1.2) + (profile.weapon && profile.weapon !== "No Weapon" ? 10 : 0);
  const powerCount = (profile.powers || []).length;
  breakdown.powers = Math.min(150, powerCount * 20 + powerCount * powerCount * 4);
  breakdown.archetype = profile.archetypes?.length ? 25 + profile.archetypes.length * 15 : 10;
  const weaknessPenalty = profile.weakness && profile.weakness !== "No Weakness" ? 25 : 0;
  const score = Math.max(0, Math.min(1000, Math.round(Object.values(breakdown).reduce((a,b) => a+b,0) - weaknessPenalty)));
  const tiers = [[100,"Weak"],[200,"Average"],[300,"Capable"],[400,"Skilled"],[500,"Elite"],[600,"Superhuman"],[700,"Legendary"],[800,"Mythical"],[900,"Divine"],[950,"Cosmic"],[1000,"Transcendent"]];
  let tier = "Absolute";
  for (const [threshold,label] of tiers) {
    if (score < threshold) { tier = label; break; }
  }
  return { score, tier, breakdown: {...breakdown, weaknessPenalty, finalScore:score} };
}
