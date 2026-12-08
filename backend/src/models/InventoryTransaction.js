import mongoose from 'mongoose';

export const TRANSACTION_TYPES = [
  'INITIAL_STOCK',
  'PURCHASE_RECEIPT',
  'CONSUMPTION',
  'ADJUSTMENT_ADD',
  'ADJUSTMENT_SUBTRACT',
];

const inventoryTransactionSchema = new mongoose.Schema(
  {
    material: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Inventory',
      required: true,
    },
    type: {
      type: String,
      enum: TRANSACTION_TYPES,
      required: true,
    },
    quantityChange: {
      type: Number,
      required: true,
    },
    previousQuantity: {
      type: Number,
      required: true,
    },
    newQuantity: {
      type: Number,
      required: true,
    },
    referenceType: {
      type: String,
      trim: true,
      default: 'MANUAL',
    },
    referenceId: {
      type: String,
      trim: true,
      default: '',
    },
    notes: {
      type: String,
      trim: true,
      default: '',
    },
    performedBy: {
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

inventoryTransactionSchema.index({ cluster: 1, material: 1, createdAt: -1 });

const InventoryTransaction = mongoose.model('InventoryTransaction', inventoryTransactionSchema);
export default InventoryTransaction;
