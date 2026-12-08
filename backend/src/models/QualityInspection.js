import mongoose from 'mongoose';

export const QUALITY_STATUSES = [
  'PENDING',
  'APPROVED',
  'PARTIALLY_APPROVED',
  'REJECTED',
  'REWORK_REQUIRED',
];

const qualityInspectionSchema = new mongoose.Schema(
  {
    inspectionNumber: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
    },
    productionPlan: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ProductionPlan',
      required: true,
    },
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    inspectedQuantity: {
      type: Number,
      required: true,
      min: 1,
    },
    approvedQuantity: {
      type: Number,
      required: true,
      min: 0,
    },
    rejectedQuantity: {
      type: Number,
      required: true,
      min: 0,
    },
    defectCategory: {
      type: String,
      trim: true,
      default: '',
    },
    defectDescription: {
      type: String,
      trim: true,
      default: '',
    },
    remarks: {
      type: String,
      trim: true,
      default: '',
    },
    inspector: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    inspectionDate: {
      type: Date,
      default: Date.now,
    },
    status: {
      type: String,
      enum: QUALITY_STATUSES,
      default: 'PENDING',
    },
    cluster: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Cluster',
      required: true,
    },
  },
  { timestamps: true }
);

qualityInspectionSchema.index({ cluster: 1, inspectionNumber: 1 }, { unique: true });

const QualityInspection = mongoose.model('QualityInspection', qualityInspectionSchema);
export default QualityInspection;
