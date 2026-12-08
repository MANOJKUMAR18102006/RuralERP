import mongoose from 'mongoose';

export const PLAN_STATUSES = ['PLANNED', 'IN_PROGRESS', 'COMPLETED', 'ON_HOLD', 'CANCELLED'];

const productionPlanSchema = new mongoose.Schema(
  {
    planNumber: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
    },
    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Order',
      required: true,
    },
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    requiredQuantity: {
      type: Number,
      required: true,
      min: 1,
    },
    completedQuantity: {
      type: Number,
      default: 0,
      min: 0,
    },
    plannedStartDate: {
      type: Date,
      required: true,
    },
    expectedCompletionDate: {
      type: Date,
      required: true,
    },
    actualCompletionDate: {
      type: Date,
    },
    priority: {
      type: String,
      enum: ['LOW', 'MEDIUM', 'HIGH', 'URGENT'],
      default: 'MEDIUM',
    },
    status: {
      type: String,
      enum: PLAN_STATUSES,
      default: 'PLANNED',
    },
    supervisor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    cluster: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Cluster',
      required: true,
    },
  },
  { timestamps: true }
);

productionPlanSchema.index({ cluster: 1, planNumber: 1 }, { unique: true });
productionPlanSchema.index({ cluster: 1, status: 1 });

const ProductionPlan = mongoose.model('ProductionPlan', productionPlanSchema);
export default ProductionPlan;
