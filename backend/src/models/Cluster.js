import mongoose from 'mongoose';

const clusterSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Cluster name is required'],
      trim: true,
    },
    code: {
      type: String,
      required: [true, 'Cluster code is required'],
      unique: true,
      uppercase: true,
      trim: true,
    },
    village: {
      type: String,
      trim: true,
      default: '',
    },
    district: {
      type: String,
      trim: true,
      default: '',
    },
    state: {
      type: String,
      trim: true,
      default: '',
    },
    address: {
      type: String,
      trim: true,
      default: '',
    },
    contactPhone: {
      type: String,
      trim: true,
      default: '',
    },
    contactEmail: {
      type: String,
      trim: true,
      lowercase: true,
      default: '',
    },
    admin: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

clusterSchema.index({ code: 1 }, { unique: true });

const Cluster = mongoose.model('Cluster', clusterSchema);
export default Cluster;
