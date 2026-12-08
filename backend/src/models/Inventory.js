import mongoose from 'mongoose';

const inventorySchema = new mongoose.Schema(
  {
    materialName: {
      type: String,
      required: [true, 'Material name is required'],
      trim: true,
    },
    materialCode: {
      type: String,
      required: [true, 'Material code is required'],
      uppercase: true,
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
    },
    unit: {
      type: String,
      required: [true, 'Unit is required'],
      trim: true,
      default: 'kg',
    },
    availableQuantity: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },
    minimumStockLevel: {
      type: Number,
      required: true,
      min: 0,
      default: 10,
    },
    unitPurchaseCost: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },
    supplier: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Supplier',
    },
    storageLocation: {
      type: String,
      trim: true,
      default: '',
    },
    cluster: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Cluster',
      required: true,
    },
  },
  { timestamps: true }
);

inventorySchema.index({ cluster: 1, materialCode: 1 }, { unique: true });
inventorySchema.index({ cluster: 1, category: 1 });

const Inventory = mongoose.model('Inventory', inventorySchema);
export default Inventory;
