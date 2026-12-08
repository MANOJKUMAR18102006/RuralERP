import mongoose from 'mongoose';

export const WAGE_TYPES = ['DAILY', 'HOURLY', 'PIECE_RATE'];
export const AVAILABILITY_STATUSES = ['AVAILABLE', 'BUSY', 'ON_LEAVE', 'INACTIVE'];

const artisanSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    name: {
      type: String,
      required: [true, 'Artisan name is required'],
      trim: true,
    },
    phone: {
      type: String,
      required: [true, 'Contact phone is required'],
      trim: true,
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: '',
    },
    address: {
      type: String,
      trim: true,
      default: '',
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
    specialization: {
      type: String,
      trim: true,
      default: 'Handloom Weaving',
    },
    wageType: {
      type: String,
      enum: WAGE_TYPES,
      default: 'PIECE_RATE',
    },
    wageRate: {
      type: Number,
      min: 0,
      default: 0,
    },
    availability: {
      type: String,
      enum: AVAILABILITY_STATUSES,
      default: 'AVAILABLE',
    },
    cluster: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Cluster',
      required: true,
    },
  },
  { timestamps: true }
);

artisanSchema.index({ cluster: 1, name: 1 });

const Artisan = mongoose.model('Artisan', artisanSchema);
export default Artisan;
