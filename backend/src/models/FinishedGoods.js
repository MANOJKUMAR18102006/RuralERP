import mongoose from 'mongoose';

const finishedGoodsSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    availableQuantity: {
      type: Number,
      default: 0,
      min: 0,
    },
    reservedQuantity: {
      type: Number,
      default: 0,
      min: 0,
    },
    deliveredQuantity: {
      type: Number,
      default: 0,
      min: 0,
    },
    cluster: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Cluster',
      required: true,
    },
  },
  { timestamps: true }
);

finishedGoodsSchema.index({ cluster: 1, product: 1 }, { unique: true });

const FinishedGoods = mongoose.model('FinishedGoods', finishedGoodsSchema);
export default FinishedGoods;
