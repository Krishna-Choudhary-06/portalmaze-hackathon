import mongoose from 'mongoose';

const scoreSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  player_name: { type: String, required: true, maxlength: 20 },
  mode: {
    type: String,
    required: true,
    enum: ['NO_WALL_BREAK', 'WALL_BREAK'],
  },
  level_name: { type: String, required: true, maxlength: 80 },
  steps_taken: { type: Number, required: true, min: 0 },
  optimal_steps: { type: Number, required: true, min: 0 },
  efficiency: { type: Number, required: true, min: 0, max: 100 },
  time_seconds: { type: Number, required: true, min: 0 },
  walls_broken: { type: Number, required: true, min: 0 },
  created_at: { type: Date, default: Date.now },
});

scoreSchema.index({ mode: 1, efficiency: -1, time_seconds: 1 });
scoreSchema.index({ level_name: 1, mode: 1, efficiency: -1, time_seconds: 1 });

export const Score = mongoose.model('Score', scoreSchema);
