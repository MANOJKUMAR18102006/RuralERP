import mongoose from 'mongoose';

export const TASK_STATUSES = ['ASSIGNED', 'IN_PROGRESS', 'COMPLETED', 'ON_HOLD', 'REJECTED'];

const reassignmentSchema = new mongoose.Schema(
  {
    fromArtisan: { type: mongoose.Schema.Types.ObjectId, ref: 'Artisan' },
    toArtisan: { type: mongoose.Schema.Types.ObjectId, ref: 'Artisan' },
    reason: { type: String, trim: true, default: '' },
    reassignedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    reassignedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const productionTaskSchema = new mongoose.Schema(
  {
    taskName: {
      type: String,
      required: [true, 'Task name is required'],
      trim: true,
    },
    productionPlan: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ProductionPlan',
      required: true,
    },
    artisan: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Artisan',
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
    startDate: {
      type: Date,
      default: Date.now,
    },
    deadline: {
      type: Date,
      required: true,
    },
    status: {
      type: String,
      enum: TASK_STATUSES,
      default: 'ASSIGNED',
    },
    wagePerUnit: {
      type: Number,
      min: 0,
      default: 0,
    },
    agreedWage: {
      type: Number,
      min: 0,
      default: 0,
    },
    isApproved: {
      type: Boolean,
      default: false,
    },
    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    approvedAt: {
      type: Date,
    },
    isPaid: {
      type: Boolean,
      default: false,
    },
    supervisor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    reassignmentHistory: {
      type: [reassignmentSchema],
      default: [],
    },
    cluster: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Cluster',
      required: true,
    },
  },
  { timestamps: true }
);

productionTaskSchema.index({ cluster: 1, artisan: 1, status: 1 });
productionTaskSchema.index({ cluster: 1, productionPlan: 1 });

const ProductionTask = mongoose.model('ProductionTask', productionTaskSchema);
export default ProductionTask;
