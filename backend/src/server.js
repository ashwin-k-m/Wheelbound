import "dotenv/config";
import express from "express";
import cors from "cors";
import morgan from "morgan";
import mongoose from "mongoose";
import { Character, GenerationSession, Wheel } from "./models.js";
import { wheels } from "./wheelConfig.js";
import { conditionalWheels } from "./conditionalConfig.js";
import { performSpin, previewNextWheel } from "./spinEngine.js";
import { calculateRarity, calculatePower } from "./scoring.js";
import crypto from "node:crypto";

const app = express();
app.use(cors({ origin: process.env.FRONTEND_URL || "*" }));
app.use(express.json({ limit: "2mb" }));
app.use(morgan("dev"));

const asyncRoute = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

app.post("/api/sessions", asyncRoute(async (req, res) => {
  const { characterName, creatorName = "", mode = "standard", bonusWheels = true, randomName = true } = req.body;
  if (!["standard", "advanced"].includes(mode)) return res.status(400).json({ error: "Invalid spin mode" });
  const names = ["Lyra Dawn","Orin Storm","Veyra Ash","Kael Ember","Mira Vale","Tharos Rune"];
  const finalName = String(characterName || "").trim() || (randomName ? names[crypto.randomInt(names.length)] : "Unnamed Wanderer");
  const session = await GenerationSession.create({ characterName: finalName, creatorName, mode, bonusWheels, pendingWheels: [], completedSpins: [], generatedResults: {}, triggerKeys: [], currentStage: "Race", status: "active" });
  res.status(201).json(session);
}));

app.get("/api/sessions/:id", asyncRoute(async (req, res) => {
  const session = await GenerationSession.findById(req.params.id);
  if (!session) return res.status(404).json({ error: "Session not found" });
  res.json(session);
}));

app.get("/api/sessions/:id/next-wheel", asyncRoute(async (req, res) => {
  const session = await GenerationSession.findById(req.params.id);
  if (!session) return res.status(404).json({ error: "Session not found" });
  res.json(session.status === "completed" ? null : await previewNextWheel(session));
}));

app.post("/api/sessions/:id/spin", asyncRoute(async (req, res) => {
  const session = await GenerationSession.findById(req.params.id);
  if (!session) return res.status(404).json({ error: "Session not found" });
  if (session.status === "completed") return res.status(409).json({ error: "Session already completed" });
  const result = await performSpin(session);
  if (!result || !(await previewNextWheel(session))) {
    session.status = "completed";
  }
  await session.save();
  res.json({ result, session });
}));

app.post("/api/sessions/:id/auto-spin", asyncRoute(async (req, res) => {
  const session = await GenerationSession.findById(req.params.id);
  if (!session) return res.status(404).json({ error: "Session not found" });
  let iterations = 0;
  while (iterations++ < 100) {
    const result = await performSpin(session);
    if (!result) break;
  }
  session.status = "completed";
  await session.save();
  res.json(session);
}));

app.get("/api/characters", asyncRoute(async (req, res) => {
  const { race, archetype, q, sort = "-createdAt" } = req.query;
  const filter = {};
  if (race) filter["profile.race"] = race;
  if (archetype) filter["profile.archetypes"] = archetype;
  if (q) filter.name = { $regex: q, $options: "i" };
  res.json(await Character.find(filter).sort(sort).lean());
}));

app.post("/api/characters", asyncRoute(async (req, res) => {
  const { sessionId, name, creatorName, profile, spinHistory } = req.body;
  if ((!profile || !spinHistory) && !sessionId) return res.status(400).json({ error: "Character profile and history are required" });
  let character;
  if (sessionId) {
    const session = await GenerationSession.findById(sessionId);
    if (!session) return res.status(404).json({ error: "Session not found" });
    if (session.status !== "completed") return res.status(409).json({ error: "Complete all spins before saving the character" });
    const existing = await Character.findOne({ "profile.sessionId": session._id.toString() });
    if (existing) return res.status(200).json(existing);
    const built = buildProfile(session);
    const rarity = calculateRarity(built);
    const power = calculatePower(built);
    character = await Character.create({
      name: String(name || session.characterName).trim() || session.characterName,
      creatorName: session.creatorName,
      profile: built,
      spinHistory: session.completedSpins,
      generationSnapshot: { wheels: await Wheel.find().lean(), session: session.toObject(), generatedAt: new Date().toISOString() },
      rarity: rarity.rarity,
      rarityScore: rarity.score,
      powerTier: power.tier,
      powerScore: power.score,
      powerBreakdown: power.breakdown,
      uniqueCardId: `WB-${crypto.randomBytes(6).toString("hex").toUpperCase()}`
    });
  } else {
    if (!name || !profile || !spinHistory) return res.status(400).json({ error: "Character name, profile, and spin history are required" });
    const rarity = calculateRarity(profile);
    const power = calculatePower(profile);
    character = await Character.create({
      name: String(name).trim(),
      creatorName,
      profile,
      spinHistory,
      rarity: rarity.rarity,
      rarityScore: rarity.score,
      powerTier: power.tier,
      powerScore: power.score,
      powerBreakdown: power.breakdown,
      uniqueCardId: `WB-${crypto.randomBytes(6).toString("hex").toUpperCase()}`
    });
  }
  res.status(201).json(character);
}));

function buildProfile(session) {
  const r = session.generatedResults;
  const subrace = r.elfType || r.elementType || r.devilEmotion || r.vampireType || r.werewolfType || r.dragonType || r.subrace || null;
  const powers = session.completedSpins.filter(spin => spin.wheelId === "extraPower").map(spin => spin.result);
  const mastery = session.completedSpins.filter(spin => spin.wheelId === "powerMastery").map(spin => spin.result);
  const archetypeSubtype = r.mageRank || r.ninjaRank || r.gladiatorType || r.weaverType || r.royalty || r.god || r.mount || r.armor || null;
  const specialAbilities = session.completedSpins
    .filter(spin => ["holyPower","cursedPower","mutation","lichPower","stealthSkill","blessing","trick","primordial","champion"].includes(spin.wheelId))
    .map(spin => spin.result);
  return {
    sessionId: session._id.toString(), name: session.characterName, race: r.race, raceRarity: "Common",
    subrace, role: r.role, height: r.height || r.size,
    archetypes: r.archetype ? [r.archetype] : [], archetypeRarity: "Common",
    archetypeSubtype, specialAbilities,
    creatorName: session.creatorName,
    strength: r.strength, speed: r.speed, durability: r.durability, iq: r.iq, fighting: r.fighting,
    weapon: r.weapon, weaponRarity: r.weapon === "No Weapon" ? "Common" : "Rare", weaponMastery: r.weaponMastery,
    enchantments: r.weaponEnchantment ? [r.weaponEnchantment] : [], powers: powers.length ? powers : (r.extraPower ? [r.extraPower] : []),
    powerMastery: mastery.length ? mastery : (r.powerMastery ? [r.powerMastery] : []),
    weakness: r.weakness, chaosForce: r.chaosForce, apexForce: r.apexForce, apexRarity: r.apexForce && r.apexForce !== "None" ? "Legendary" : "Common",
    mount: r.mount, armor: r.armor, conditionalResults: r
  };
}

app.get("/api/characters/:id", asyncRoute(async (req, res) => {
  const character = await Character.findById(req.params.id);
  if (!character) return res.status(404).json({ error: "Character not found" });
  res.json(character);
}));

app.put("/api/characters/:id", asyncRoute(async (req, res) => {
  const allowed = {};
  if (typeof req.body.favorite === "boolean") allowed.favorite = req.body.favorite;
  if (!Object.keys(allowed).length) return res.status(400).json({ error: "No supported character fields provided" });
  const character = await Character.findByIdAndUpdate(req.params.id, allowed, { new: true, runValidators: true });
  if (!character) return res.status(404).json({ error: "Character not found" });
  res.json(character);
}));

app.post("/api/characters/:id/duplicate", asyncRoute(async (req, res) => {
  const source = await Character.findById(req.params.id).lean();
  if (!source) return res.status(404).json({ error: "Character not found" });
  delete source._id;
  source.name = `${source.name} Copy`;
  source.favorite = false;
  source.uniqueCardId = `WB-${crypto.randomBytes(6).toString("hex").toUpperCase()}`;
  const duplicate = await Character.create(source);
  res.status(201).json(duplicate);
}));

app.post("/api/characters/import", asyncRoute(async (req, res) => {
  if (!req.body?.name || !req.body?.profile) return res.status(400).json({ error: "Valid character JSON is required" });
  const rarity = calculateRarity(req.body.profile);
  const power = calculatePower(req.body.profile);
  const imported = await Character.create({
    name: req.body.name,
    creatorName: req.body.creatorName || "",
    profile: req.body.profile,
    spinHistory: Array.isArray(req.body.spinHistory) ? req.body.spinHistory : [],
    generationSnapshot: req.body.generationSnapshot || {},
    rarity: req.body.rarity || rarity.rarity,
    rarityScore: req.body.rarityScore ?? rarity.score,
    powerTier: req.body.powerTier || power.tier,
    powerScore: req.body.powerScore ?? power.score,
    powerBreakdown: req.body.powerBreakdown || power.breakdown,
    favorite: Boolean(req.body.favorite),
    uniqueCardId: `WB-${crypto.randomBytes(6).toString("hex").toUpperCase()}`
  });
  res.status(201).json(imported);
}));

app.delete("/api/characters/:id", asyncRoute(async (req, res) => {
  const character = await Character.findByIdAndDelete(req.params.id);
  if (!character) return res.status(404).json({ error: "Character not found" });
  res.status(204).end();
}));

app.get("/api/wheels", asyncRoute(async (req, res) => {
  const stored = await Wheel.find().sort({ wheelId: 1 }).lean();
  const storedIds = new Set(stored.map(wheel => wheel.wheelId));
  const missingDefaults = [...wheels, ...conditionalWheels].filter(wheel => !storedIds.has(wheel.wheelId));
  res.json([...stored, ...missingDefaults]);
}));

app.get("/api/wheels/:id", asyncRoute(async (req, res) => {
  const wheel = await Wheel.findOne({ wheelId: req.params.id });
  res.json(wheel || [...wheels, ...conditionalWheels].find(x => x.wheelId === req.params.id) || null);
}));

app.post("/api/wheels", asyncRoute(async (req, res) => {
  if (!req.body.wheelId || !req.body.name) return res.status(400).json({ error: "wheelId and name are required" });
  res.status(201).json(await Wheel.create(req.body));
}));

app.post("/api/wheels/reset", asyncRoute(async (req, res) => {
  await Wheel.deleteMany({});
  res.json([...wheels, ...conditionalWheels]);
}));

app.put("/api/wheels/:id", asyncRoute(async (req, res) => {
  const wheel = await Wheel.findOneAndUpdate({ wheelId: req.params.id }, req.body, { new: true, runValidators: true, upsert: true });
  res.json(wheel);
}));

app.delete("/api/wheels/:id", asyncRoute(async (req, res) => {
  const wheel = await Wheel.findOneAndDelete({ wheelId: req.params.id });
  if (!wheel) return res.status(404).json({ error: "Wheel not found" });
  res.status(204).end();
}));

app.get("/api/stats", asyncRoute(async (req, res) => {
  res.json({
    characters: await Character.countDocuments(),
    wheels: [...wheels, ...conditionalWheels].length,
    spins: await GenerationSession.aggregate([{ $project: { count: { $size: { $ifNull: ["$completedSpins", []] } } } }, { $group: { _id: null, total: { $sum: "$count" } } }]).then(rows => rows[0]?.total || 0)
  });
}));

app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.message || "Internal server error" });
});

async function start() {
  const mongo = process.env.MONGODB_URI;
  let mongoReady = false;
  try {
    await mongoose.connect(mongo);
    mongoReady = true;
    console.log("MongoDB connected");
  } catch (error) {
    console.warn("MongoDB unavailable - running with in-memory seed only:", error.message);
  }
  const port = process.env.PORT || 5000;
  app.listen(port, () => console.log(`Wheelbound API running on http://localhost:${port}`));
}

start();
