import mongoose from 'mongoose';

const artisanProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    cluster: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Cluster',
      required: true,
    },
    craftType: {
      type: String,
      trim: true,
      default: 'Handloom Weaving',
    },
    skills: {
      type: [String],
      default: [],
    },
    experienceYears: {
      type: Number,
      min: 0,
      default: 0,
    },
    villageUnit: {
      type: String,
      trim: true,
      default: '',
    },
    dailyWageRate: {
      type: Number,
      min: 0,
      default: 0,
    },
    availabilityStatus: {
      type: String,
      enum: ['ACTIVE', 'ON_LEAVE', 'INACTIVE'],
      default: 'ACTIVE',
    },
  },
  {
    timestamps: true,
  }
);

artisanProfileSchema.index({ cluster: 1 });

const ArtisanProfile = mongoose.model('ArtisanProfile', artisanProfileSchema);
export default ArtisanProfile;
