import mongoose from 'mongoose';

const requiredMaterialSchema = new mongoose.Schema(
  {
    material: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Inventory',
      required: true,
    },
    quantityPerUnit: {
      type: Number,
      required: true,
      min: 0.001,
    },
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
    },
    sku: {
      type: String,
      required: [true, 'Product SKU is required'],
      uppercase: true,
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    unit: {
      type: String,
      required: [true, 'Unit of measurement is required'],
      trim: true,
      default: 'pcs',
    },
    sellingPrice: {
      type: Number,
      required: [true, 'Selling price is required'],
      min: 0,
    },
    estimatedCost: {
      type: Number,
      min: 0,
      default: 0,
    },
    requiredMaterials: {
      type: [requiredMaterialSchema],
      default: [],
    },
    imageUrl: {
      type: String,
      trim: true,
      default: '',
    },
    isArchived: {
      type: Boolean,
      default: false,
    },
    cluster: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Cluster',
      required: true,
    },
  },
  { timestamps: true }
);

productSchema.index({ cluster: 1, sku: 1 }, { unique: true });
productSchema.index({ cluster: 1, category: 1 });

const Product = mongoose.model('Product', productSchema);
export default Product;
