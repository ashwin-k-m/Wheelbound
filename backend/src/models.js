import mongoose from "mongoose";

const OptionSchema = new mongoose.Schema({
  id: { type: String, default: "" },
  name: { type: String, required: true },
  weight: { type: Number, default: 10, min: 0 },
  rarity: { type: String, default: "Common" },
  description: { type: String, default: "" },
  effects: [{ type: mongoose.Schema.Types.Mixed }],
  triggers: [{ type: mongoose.Schema.Types.Mixed }],
  metadata: { type: mongoose.Schema.Types.Mixed, default: {} }
}, { _id: false });

export const Wheel = mongoose.models.Wheel || mongoose.model("Wheel", new mongoose.Schema({
  wheelId: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  description: { type: String, default: "" },
  options: [OptionSchema],
  configuration: { type: mongoose.Schema.Types.Mixed, default: {} },
  enabled: { type: Boolean, default: true }
}, { timestamps: true }));

export const GenerationSession = mongoose.models.GenerationSession || mongoose.model("GenerationSession", new mongoose.Schema({
  characterName: String,
  creatorName: String,
  mode: { type: String, enum: ["standard", "advanced"], default: "standard" },
  bonusWheels: { type: Boolean, default: true },
  currentStage: String,
  completedSpins: [{ type: mongoose.Schema.Types.Mixed }],
  pendingWheels: [{ type: mongoose.Schema.Types.Mixed }],
  generatedResults: { type: mongoose.Schema.Types.Mixed, default: {} },
  triggerKeys: [{ type: String, default: [] }],
  status: { type: String, enum: ["active", "completed", "abandoned"], default: "active" }
}, { timestamps: true }));

export const Character = mongoose.models.Character || mongoose.model("Character", new mongoose.Schema({
  name: { type: String, required: true },
  creatorName: String,
  profile: { type: mongoose.Schema.Types.Mixed, required: true },
  spinHistory: [{ type: mongoose.Schema.Types.Mixed }],
  generationSnapshot: { type: mongoose.Schema.Types.Mixed, default: {} },
  rarity: { type: String, default: "Common" },
  rarityScore: { type: Number, default: 0 },
  powerTier: { type: String, default: "Weak" },
  powerScore: { type: Number, default: 0, min: 0, max: 1000 },
  powerBreakdown: { type: mongoose.Schema.Types.Mixed, default: {} },
  uniqueCardId: { type: String, unique: true, sparse: true },
  favorite: { type: Boolean, default: false }
}, { timestamps: true }));
