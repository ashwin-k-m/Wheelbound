export const racialProbabilityBounds = { min: 0.25, max: 3 };

const rule = (keywords, multiplier) => ({ keywords, multiplier });
const profile = (trait, stats = {}, optionModifiers = {}) => ({ trait, stats, optionModifiers });
const hasOwn = (object, key) => Object.prototype.hasOwnProperty.call(object, key);

export const raceProbabilityProfiles = {
  Human: profile("Balanced adaptability keeps every attribute close to its base odds."),
  Elf: profile("Grace and arcane study favor speed, insight, precision, and magical talent.", {
    strength: 0.75, speed: 1.55, durability: 0.8, iq: 1.4, fighting: 1.05, weaponMastery: 1.25, powerMastery: 1.35
  }, {
    extraPower: [rule(["telepathy", "precognition", "illusion", "light manipulation", "wind manipulation", "invisibility"], 1.45)],
    weaponEnchantment: [rule(["light", "wind", "ice", "critical strike", "piercing"], 1.3)],
    weapon: [rule(["bow", "dagger", "dual daggers", "staff"], 1.3)]
  }),
  Dwarf: profile("Mountain-forged endurance and craft favor strength, resilience, and weapon mastery.", {
    strength: 1.5, speed: 0.75, durability: 1.55, iq: 1.05, fighting: 1.15, weaponMastery: 1.65
  }, {
    weaponEnchantment: [rule(["earth", "explosion", "piercing", "critical strike"], 1.25)],
    weapon: [rule(["axe", "battle axe", "hammer", "warhammer", "mace"], 1.35)]
  }),
  Goblin: profile("A nimble, opportunistic build favors speed and evasive tricks over brute force.", {
    strength: 0.8, speed: 1.25, durability: 0.85, iq: 1.05, fighting: 1.05, weaponMastery: 1.05
  }, {
    extraPower: [rule(["invisibility", "duplication", "shapeshifting"], 1.35)],
    weapon: [rule(["dagger", "dual daggers", "bow", "improvised weapon"], 1.25)]
  }),
  Orc: profile("Powerful physique and combat instincts favor physical strength and fighting.", {
    strength: 1.65, speed: 0.95, durability: 1.4, iq: 0.75, fighting: 1.5, weaponMastery: 1.2, powerMastery: 0.85
  }, {
    extraPower: [
      rule(["super strength", "regeneration", "critical strike", "pain suppression"], 1.35),
      rule(["telepathy", "mind control", "precognition", "reality warping"], 0.7)
    ]
  }),
  Giant: profile("Immense size favors exceptional strength and durability, with reduced agility.", {
    strength: 1.9, speed: 0.6, durability: 1.8, iq: 0.8, fighting: 1.2
  }, {
    extraPower: [rule(["super strength", "size manipulation", "density manipulation"], 1.35)]
  }),
  Titan: profile("A colossal, near-mythic frame favors strength and resilience.", {
    strength: 1.75, speed: 0.8, durability: 1.8, iq: 1.1, fighting: 1.2, powerMastery: 1.1
  }, {
    extraPower: [rule(["gravity", "earth", "size manipulation", "density manipulation"], 1.35)]
  }),
  "Dragon Slayer": profile("Specialized combat training favors fighting skill and weapon mastery.", {
    strength: 1.2, speed: 1.1, durability: 1.15, fighting: 1.55, weaponMastery: 1.5
  }, {
    weapon: [rule(["sword", "katana", "greatsword", "spear", "lance", "bow"], 1.3)],
    weaponEnchantment: [rule(["fire", "ice", "lightning", "piercing", "critical strike"], 1.25)]
  }),
  Reptile: profile("A resilient, adaptable build favors durability and natural recovery.", {
    strength: 1.05, speed: 1.05, durability: 1.3, iq: 0.95, fighting: 1.05
  }, {
    extraPower: [rule(["regeneration", "poison", "water manipulation", "shapeshifting"], 1.35)],
    weaponEnchantment: [rule(["poison", "life drain", "regeneration"], 1.25)]
  }),
  Birdkin: profile("Aerial agility favors speed and flight, while trading away some durability.", {
    strength: 0.9, speed: 1.4, durability: 0.85, iq: 1.05, fighting: 1.1
  }, {
    extraPower: [rule(["flight", "wind manipulation", "weather control"], 1.6)],
    weapon: [rule(["bow", "crossbow"], 1.3)]
  }),
  Merfolk: profile("Aquatic adaptation favors mobility and water-aligned abilities.", {
    strength: 0.95, speed: 1.15, durability: 1.05, iq: 1.05
  }, {
    extraPower: [rule(["water manipulation", "animal communication", "weather control"], 1.5)],
    weaponEnchantment: [rule(["water", "ice", "life drain"], 1.3)]
  }),
  Dryad: profile("A nature-bound spirit favors magical insight and plant-aligned powers.", {
    strength: 0.9, speed: 1.1, durability: 1.05, iq: 1.2, powerMastery: 1.2
  }, {
    extraPower: [rule(["plant manipulation", "vine manipulation", "weather control", "animal communication", "regeneration"], 1.6)],
    weaponEnchantment: [rule(["life drain", "regeneration", "light"], 1.25)]
  }),
  Gnome: profile("Inventiveness and learning favor intelligence, with a smaller physical frame.", {
    strength: 0.8, speed: 1.1, durability: 0.85, iq: 1.4, weaponMastery: 1.1, powerMastery: 1.2
  }, {
    extraPower: [rule(["duplication", "density manipulation", "energy absorption", "quantum manipulation"], 1.35)],
    weapon: [rule(["wand", "staff", "book", "magical artifact"], 1.3)]
  }),
  Gargoyle: profile("A stone-like body favors durability and strength over speed.", {
    strength: 1.35, speed: 0.8, durability: 1.65, iq: 0.9, fighting: 1.1
  }, {
    extraPower: [rule(["flight", "density manipulation", "stone", "darkness"], 1.35)]
  }),
  Spirit: profile("An incorporeal nature favors insight and supernatural abilities over physical resilience.", {
    strength: 0.8, speed: 1.2, durability: 0.75, iq: 1.35, powerMastery: 1.3
  }, {
    extraPower: [rule(["telepathy", "invisibility", "flight", "soul manipulation", "energy absorption"], 1.5)]
  }),
  Android: profile("A precise, engineered build favors intelligence, resilience, and controlled mastery.", {
    strength: 1.05, speed: 1.05, durability: 1.3, iq: 1.45, fighting: 1.1, weaponMastery: 1.25, powerMastery: 1.15
  }, {
    extraPower: [rule(["energy absorption", "super intelligence", "duplication", "quantum manipulation", "density manipulation"], 1.45)],
    weapon: [rule(["gun", "cannon", "crossbow", "bow"], 1.3)]
  }),
  Genie: profile("A supernatural, wish-shaping nature favors insight and versatile powers.", {
    strength: 1.05, speed: 1.2, durability: 1.05, iq: 1.35, powerMastery: 1.3
  }, {
    extraPower: [rule(["reality warping", "element manipulation", "gravity manipulation", "telepathy", "illusion"], 1.4)]
  }),
  Centaur: profile("A mobile, physically capable build favors speed, strength, and combat skill.", {
    strength: 1.2, speed: 1.25, durability: 1.1, iq: 1.0, fighting: 1.25, weaponMastery: 1.2
  }, {
    weapon: [rule(["bow", "spear", "lance"], 1.35)],
    extraPower: [rule(["super speed", "animal communication"], 1.3)]
  }),
  Nucleite: profile("An energy-centered build favors resilience, insight, and high-energy abilities.", {
    strength: 1.05, speed: 1.0, durability: 1.2, iq: 1.2, powerMastery: 1.15
  }, {
    extraPower: [rule(["plasma", "energy absorption", "quantum", "gravity", "radiation"], 1.55)],
    weaponEnchantment: [rule(["plasma", "energy absorption", "explosion"], 1.4)]
  }),
  Fey: profile("Fey magic favors agility, cleverness, and illusion over brute strength.", {
    strength: 0.8, speed: 1.3, durability: 0.85, iq: 1.2, powerMastery: 1.25
  }, {
    extraPower: [rule(["illusion", "invisibility", "shapeshifting", "plant manipulation", "fate manipulation"], 1.5)],
    weaponEnchantment: [rule(["light", "sleep induction", "pain relay"], 1.25)]
  }),
  Demon: profile("Supernatural force favors strength and volatile dark or fiery abilities.", {
    strength: 1.3, speed: 1.05, durability: 1.15, iq: 1.1, fighting: 1.2
  }, {
    extraPower: [rule(["darkness", "fire", "magma", "necromancy", "corruption", "void"], 1.5)],
    cursedPower: [rule(["darkness", "hellfire", "demonic", "corruption", "power negation"], 1.5)],
    weaponEnchantment: [rule(["darkness", "fire", "corruption"], 1.4)],
    weakness: [rule(["rage", "power instability", "poor control"], 1.4)]
  }),
  Angel: profile("A swift, resilient nature favors holy, healing, and light-aligned abilities.", {
    strength: 1.05, speed: 1.3, durability: 1.3, iq: 1.2, powerMastery: 1.25
  }, {
    extraPower: [rule(["light", "healing", "regeneration", "flight", "fate"], 1.5)],
    holyPower: [rule(["divine", "healing", "celestial", "sacred", "blessing", "resurrection", "light"], 1.6)],
    blessing: [rule(["radiant", "guardian", "second chance", "fated"], 1.5)],
    weaponEnchantment: [rule(["light", "life drain", "regeneration"], 1.4)]
  }),
  Chimera: profile("A composite physique favors physical versatility and a broad range of powers.", {
    strength: 1.3, speed: 1.15, durability: 1.25, iq: 0.95, fighting: 1.15
  }, {
    extraPower: [rule(["shapeshifting", "regeneration", "animal communication", "super strength", "super speed"], 1.35)]
  }),
  Undead: profile("Undeath favors persistence and dark powers, while leaving vulnerabilities to light and fire.", {
    strength: 1.1, speed: 0.9, durability: 1.4, iq: 0.9, fighting: 1.05
  }, {
    extraPower: [rule(["regeneration", "necromancy", "darkness", "life drain", "soul manipulation"], 1.5)],
    weaponEnchantment: [rule(["darkness", "blood", "life drain"], 1.4)],
    weakness: [rule(["fire vulnerability", "daylight vulnerability"], 1.6)]
  }),
  Beastfolk: profile("Heightened animal instincts favor speed, physical resilience, and combat.", {
    strength: 1.15, speed: 1.25, durability: 1.1, iq: 0.95, fighting: 1.2
  }, {
    extraPower: [rule(["animal communication", "regeneration", "super speed", "super strength"], 1.4)]
  }),
  Golem: profile("A constructed body favors exceptional durability and strength, with reduced agility and insight.", {
    strength: 1.45, speed: 0.55, durability: 2.0, iq: 0.7, fighting: 1.1
  }, {
    extraPower: [rule(["density manipulation", "super strength", "earth manipulation", "regeneration"], 1.45)]
  }),
  "Hive Mind": profile("A shared consciousness favors intelligence, coordination, and mental powers.", {
    strength: 1.0, speed: 1.0, durability: 1.05, iq: 1.5, fighting: 1.1, powerMastery: 1.25
  }, {
    extraPower: [rule(["telepathy", "mind control", "duplication", "memory manipulation", "animal communication"], 1.55)]
  }),
  "Symbiotic Being": profile("A bonded, adaptive form favors resilience and regenerative or transformative powers.", {
    strength: 1.1, speed: 1.05, durability: 1.35, iq: 1.05, fighting: 1.1
  }, {
    extraPower: [rule(["regeneration", "shapeshifting", "duplication", "energy absorption", "density manipulation"], 1.55)],
    weaponEnchantment: [rule(["life drain", "regeneration", "energy absorption"], 1.4)]
  }),
  Dragonborn: profile("Draconic heritage favors strength, durability, and elemental potential.", {
    strength: 1.4, speed: 1.05, durability: 1.4, iq: 1.05, fighting: 1.15, weaponMastery: 1.1
  }, {
    extraPower: [rule(["fire", "ice", "lightning", "plasma", "wind", "earth"], 1.2)],
    weaponEnchantment: [rule(["fire", "ice", "lightning", "plasma"], 1.35)]
  }),
  Elemental: profile("Elemental nature favors resilient bodies and powers aligned with its element.", {
    strength: 1.05, speed: 1.1, durability: 1.2, iq: 1.05, powerMastery: 1.1
  }),
  Devil: profile("Infernal heritage favors strength, combat, and volatile supernatural abilities.", {
    strength: 1.3, speed: 1.0, durability: 1.15, iq: 1.15, fighting: 1.2
  }, {
    extraPower: [rule(["darkness", "fire", "magma", "corruption", "void"], 1.45)],
    cursedPower: [rule(["demonic", "darkness", "hellfire", "corruption", "catastrophe"], 1.55)],
    weaponEnchantment: [rule(["darkness", "fire", "corruption"], 1.35)],
    weakness: [rule(["rage", "arrogance", "power instability", "poor control"], 1.3)]
  }),
  Vampire: profile("Predatory speed, strength, and supernatural recovery are favored, alongside daylight risk.", {
    strength: 1.25, speed: 1.45, durability: 1.0, iq: 1.2, fighting: 1.2
  }, {
    extraPower: [rule(["regeneration", "life drain", "darkness", "blood"], 2.6)],
    lichPower: [rule(["regeneration", "life drain", "darkness"], 2.0)],
    weaponEnchantment: [rule(["blood", "life drain", "darkness", "regeneration"], 1.8)],
    weakness: [rule(["daylight vulnerability", "limited lifespan"], 2.0)]
  }),
  Werewolf: profile("A powerful, fast hunter favors physical combat and regeneration, with control-related risks.", {
    strength: 1.45, speed: 1.4, durability: 1.2, iq: 0.85, fighting: 1.4
  }, {
    extraPower: [rule(["regeneration", "super strength", "super speed", "animal communication"], 1.6)],
    weaponEnchantment: [rule(["blood", "regeneration", "critical strike"], 1.35)],
    weakness: [rule(["poor control", "rage", "fear", "fire vulnerability"], 1.5)]
  })
};

const subtypeWheelByRace = {
  Elf: "elfType",
  Dragonborn: "dragonType",
  Elemental: "elementType",
  Devil: "devilEmotion",
  Vampire: "vampireType",
  Werewolf: "werewolfType"
};

const subtypeProfiles = {
  Elf: {
    "High Elf": profile("High Elf learning strengthens intelligence and magical mastery.", { iq: 1.3, powerMastery: 1.4 }, {
      extraPower: [rule(["telepathy", "precognition", "illusion", "light manipulation"], 1.45)],
      weaponEnchantment: [rule(["light", "critical strike"], 1.3)]
    }),
    "Shadow Elf": profile("Shadow Elf training favors speed, stealth, and darkness.", { speed: 1.25, fighting: 1.1 }, {
      stealthSkill: [rule(["shadow", "silent", "invisibility", "ghost"], 1.6)],
      extraPower: [rule(["darkness", "invisibility", "illusion", "shadow"], 1.55)],
      weaponEnchantment: [rule(["darkness", "soul touch"], 1.4)]
    }),
    "Wood Elf": profile("Wood Elf traditions favor agility, bows, and nature powers.", { speed: 1.2, weaponMastery: 1.15 }, {
      weapon: [rule(["bow", "crossbow"], 1.4)],
      extraPower: [rule(["plant", "vine", "animal communication", "weather"], 1.45)]
    }),
    "Sea Elf": profile("Sea Elf adaptations favor mobility and water-aligned abilities.", { speed: 1.15, durability: 1.05 }, {
      extraPower: [rule(["water", "ice", "animal communication"], 1.5)],
      weaponEnchantment: [rule(["water", "ice"], 1.35)]
    })
  },
  Dragonborn: {
    Flame: profile("Flame scales favor fire powers and fire enchantments.", {}, {
      extraPower: [rule(["fire", "flame", "magma"], 2.4)],
      weaponEnchantment: [rule(["fire", "explosion"], 2.2)]
    }),
    Fire: profile("Fire affinity favors fire powers and fire enchantments.", {}, {
      extraPower: [rule(["fire", "flame", "magma"], 2.4)],
      weaponEnchantment: [rule(["fire", "explosion"], 2.2)]
    }),
    Storm: profile("Storm affinity favors lightning, wind, and weather powers.", { speed: 1.1 }, {
      extraPower: [rule(["lightning", "wind", "weather"], 2.2)],
      weaponEnchantment: [rule(["lightning", "plasma"], 2.0)]
    }),
    Frost: profile("Frost affinity favors ice powers and ice enchantments.", { durability: 1.05 }, {
      extraPower: [rule(["ice", "water", "cold"], 2.4)],
      weaponEnchantment: [rule(["ice", "paralysis"], 2.2)]
    }),
    Ice: profile("Ice affinity favors ice powers and ice enchantments.", { durability: 1.05 }, {
      extraPower: [rule(["ice", "water", "cold"], 2.4)],
      weaponEnchantment: [rule(["ice", "paralysis"], 2.2)]
    }),
    Void: profile("Void affinity favors darkness and void powers.", { iq: 1.1, powerMastery: 1.15 }, {
      extraPower: [rule(["void", "darkness", "dimension", "soul"], 2.0)],
      weaponEnchantment: [rule(["darkness", "corruption", "reality"], 1.8)]
    }),
    Celestial: profile("Celestial affinity favors light, holy, and restorative powers.", { iq: 1.1, powerMastery: 1.15 }, {
      extraPower: [rule(["light", "healing", "regeneration", "fate"], 1.8)],
      weaponEnchantment: [rule(["light", "regeneration"], 2.0)]
    }),
    Ancient: profile("Ancient blood strengthens draconic physical and elemental gifts.", { strength: 1.2, durability: 1.2 }, {
      extraPower: [rule(["fire", "ice", "lightning", "wind", "earth", "plasma"], 1.5)],
      weaponEnchantment: [rule(["fire", "ice", "lightning", "plasma"], 1.5)]
    })
  },
  Elemental: {
    Fire: profile("Fire affinity favors fiery powers and enchantments.", { strength: 1.1 }, {
      extraPower: [rule(["fire", "flame", "magma"], 2.2)],
      weaponEnchantment: [rule(["fire", "explosion"], 2.0)]
    }),
    Water: profile("Water affinity favors water powers and fluid mobility.", { speed: 1.1 }, {
      extraPower: [rule(["water", "ice", "weather"], 2.0)],
      weaponEnchantment: [rule(["water", "ice"], 1.8)]
    }),
    Earth: profile("Earth affinity favors strength, durability, and earth powers.", { strength: 1.15, durability: 1.2, speed: 0.9 }, {
      extraPower: [rule(["earth", "plant", "vine", "density"], 2.0)],
      weaponEnchantment: [rule(["earth", "piercing"], 1.8)]
    }),
    Wind: profile("Wind affinity favors speed and air powers.", { speed: 1.2 }, {
      extraPower: [rule(["wind", "flight", "weather"], 2.2)],
      weaponEnchantment: [rule(["wind", "space cutting"], 1.8)]
    }),
    Lightning: profile("Lightning affinity favors speed and electrical powers.", { speed: 1.15 }, {
      extraPower: [rule(["lightning", "plasma", "energy absorption"], 2.2)],
      weaponEnchantment: [rule(["lightning", "plasma"], 2.0)]
    }),
    Ice: profile("Ice affinity favors resilient control and ice powers.", { durability: 1.15 }, {
      extraPower: [rule(["ice", "water"], 2.2)],
      weaponEnchantment: [rule(["ice", "paralysis"], 2.0)]
    }),
    Light: profile("Light affinity favors insight and restorative powers.", { iq: 1.1 }, {
      extraPower: [rule(["light", "healing", "regeneration", "fate"], 2.0)],
      weaponEnchantment: [rule(["light", "regeneration"], 2.0)]
    }),
    Darkness: profile("Darkness affinity favors shadow and soul powers.", { speed: 1.1 }, {
      extraPower: [rule(["darkness", "void", "soul", "necromancy"], 2.0)],
      weaponEnchantment: [rule(["darkness", "corruption", "soul"], 1.8)]
    })
  },
  Devil: {
    Despair: profile("Despair favors endurance and draining powers.", { durability: 1.1 }, {
      cursedPower: [rule(["necrotic", "plague", "mortality", "catastrophe"], 1.45)]
    }),
    Jealousy: profile("Jealousy favors cunning and powers that influence minds.", { iq: 1.15 }, {
      cursedPower: [rule(["imagination", "possession", "power negation"], 1.4)],
      extraPower: [rule(["mind control", "telepathy", "memory manipulation"], 1.4)]
    }),
    Fear: profile("Fear favors evasive speed and disorienting powers.", { speed: 1.15 }, {
      cursedPower: [rule(["shadow", "shade", "fear", "imagination"], 1.4)],
      extraPower: [rule(["invisibility", "illusion", "darkness"], 1.4)]
    }),
    Hatred: profile("Hatred favors strength and aggressive combat.", { strength: 1.15, fighting: 1.2 }, {
      cursedPower: [rule(["hellfire", "chains", "catastrophe", "corruption"], 1.4)]
    }),
    Disgust: profile("Disgust favors corruption and debilitating abilities.", {}, {
      cursedPower: [rule(["plague", "necrotic", "convulsion", "corruption"], 1.45)],
      extraPower: [rule(["disease control", "poison", "necromancy"], 1.4)]
    })
  },
  Vampire: {
    Bloodbound: profile("Bloodbound nature strengthens regeneration and life-draining traits.", { strength: 1.1 }, {
      extraPower: [rule(["regeneration", "life drain", "blood"], 1.7)],
      weaponEnchantment: [rule(["blood", "life drain", "regeneration"], 1.7)]
    }),
    Ancient: profile("Ancient blood favors knowledge and enduring supernatural power.", { iq: 1.15, durability: 1.1, powerMastery: 1.1 }, {
      extraPower: [rule(["darkness", "life drain", "necromancy"], 1.35)]
    }),
    Shadowblood: profile("Shadowblood favors speed and darkness-aligned powers.", { speed: 1.15 }, {
      extraPower: [rule(["darkness", "invisibility", "void"], 1.6)],
      weaponEnchantment: [rule(["darkness", "blood"], 1.5)]
    }),
    Solarborn: profile("Solarborn blood resists daylight and favors light-aligned powers.", { speed: 1.05 }, {
      weakness: [rule(["daylight vulnerability"], 0.45)],
      extraPower: [rule(["light", "regeneration"], 1.35)],
      weaponEnchantment: [rule(["light", "regeneration"], 1.35)]
    }),
    Royalline: profile("Royalline heritage favors insight, command, and mastery.", { iq: 1.1, powerMastery: 1.15 }, {
      extraPower: [rule(["mind control", "telepathy", "fate"], 1.35)]
    })
  },
  Werewolf: {
    Lunar: profile("Lunar cycles favor speed and regenerative power.", { speed: 1.2 }, {
      extraPower: [rule(["regeneration", "super speed"], 1.4)]
    }),
    Feral: profile("Feral instinct favors strength and close-combat aggression.", { strength: 1.2, fighting: 1.15 }, {
      extraPower: [rule(["super strength", "animal communication", "regeneration"], 1.35)]
    }),
    Alpha: profile("Alpha leadership favors strength and combat mastery.", { strength: 1.15, fighting: 1.2, weaponMastery: 1.1 }),
    Eldritch: profile("Eldritch traits favor insight and uncanny powers.", { iq: 1.15, powerMastery: 1.15 }, {
      extraPower: [rule(["void", "telepathy", "reality warping", "soul"], 1.4)]
    }),
    Primal: profile("Primal ancestry favors strength, durability, and recovery.", { strength: 1.15, durability: 1.15 }, {
      extraPower: [rule(["regeneration", "super strength", "animal communication"], 1.35)]
    })
  }
};

function getSubtypeProfile(race, subtype) {
  if (!race || !subtype) return null;
  const profiles = hasOwn(subtypeProfiles, race) ? subtypeProfiles[race] : null;
  if (!profiles) return null;
  const exact = hasOwn(profiles, subtype) ? profiles[subtype] : null;
  if (exact) return exact;
  const normalizedSubtype = String(subtype).toLowerCase();
  return Object.entries(profiles).find(([name]) => name.toLowerCase() === normalizedSubtype)?.[1] || null;
}

function tierMultiplier(profileValue, index, optionCount) {
  if (!Number.isFinite(profileValue) || profileValue <= 0 || optionCount < 2) return 1;
  const percentile = index / (optionCount - 1);
  return profileValue ** (2 * percentile - 1);
}

function optionMultiplier(profile, wheelId, option) {
  const optionName = String(option.name || "").toLowerCase();
  const rules = profile?.optionModifiers?.[wheelId] || [];
  return rules.reduce((multiplier, currentRule) => {
    const matches = currentRule.keywords.some(keyword => optionName.includes(keyword.toLowerCase()));
    return matches ? multiplier * currentRule.multiplier : multiplier;
  }, 1);
}

function profileMultiplier(profile, wheelId, option, index, optionCount) {
  const tier = tierMultiplier(profile?.stats?.[wheelId], index, optionCount);
  return tier * optionMultiplier(profile, wheelId, option);
}

function clampMultiplier(multiplier) {
  return Math.min(racialProbabilityBounds.max, Math.max(racialProbabilityBounds.min, multiplier));
}

export function getRacialInfluence(session) {
  const results = session?.generatedResults || {};
  const race = results.race || null;
  const raceProfile = hasOwn(raceProbabilityProfiles, race) ? raceProbabilityProfiles[race] : null;
  if (!race || !raceProfile) return null;
  const subtypeWheelId = hasOwn(subtypeWheelByRace, race) ? subtypeWheelByRace[race] : null;
  const subtype = subtypeWheelId ? results[subtypeWheelId] || null : null;
  const subtypeProfile = getSubtypeProfile(race, subtype);
  const message = subtypeProfile
    ? `${race} racial trait: ${raceProfile.trait} ${subtype} subtype: ${subtypeProfile.trait}`
    : `${race} racial trait: ${raceProfile.trait}`;
  return { race, subtype, message };
}

export function getAdjustedWheelOptions(wheel, session) {
  const enabled = (wheel.options || []).filter(option => option.enabled !== false);
  if (!enabled.length) return [];

  const results = session?.generatedResults || {};
  const race = results.race;
  const raceProfile = hasOwn(raceProbabilityProfiles, race) ? raceProbabilityProfiles[race] : null;
  const subtypeWheelId = hasOwn(subtypeWheelByRace, race) ? subtypeWheelByRace[race] : null;
  const subtype = subtypeWheelId ? results[subtypeWheelId] : null;
  const subtypeProfile = getSubtypeProfile(race, subtype);
  const equalProbability = Boolean(wheel.configuration?.equalProbability);
  const configuredWeights = enabled.map(option => {
    const weight = Number(option.weight);
    return Number.isFinite(weight) ? Math.max(0, weight) : 0;
  });
  const useEqualBaseWeights = equalProbability || configuredWeights.every(weight => weight === 0);
  const adjusted = enabled.map((option, index) => {
    const baseWeight = configuredWeights[index];
    const raceMultiplier = profileMultiplier(raceProfile, wheel.wheelId, option, index, enabled.length);
    const subtypeMultiplier = profileMultiplier(subtypeProfile, wheel.wheelId, option, index, enabled.length);
    const racialMultiplier = clampMultiplier(raceMultiplier * subtypeMultiplier);
    const effectiveBaseWeight = useEqualBaseWeights ? 1 : baseWeight;
    return {
      ...option,
      configuredWeight: baseWeight,
      baseWeight: effectiveBaseWeight,
      raceMultiplier,
      subtypeMultiplier,
      racialMultiplier,
      weight: effectiveBaseWeight * racialMultiplier
    };
  });
  const totalWeight = adjusted.reduce((sum, option) => sum + option.weight, 0);
  return adjusted.map(option => ({
    ...option,
    probability: totalWeight ? (option.weight / totalWeight) * 100 : 100 / adjusted.length
  }));
}
