import mongoose from 'mongoose';

export const ORDER_STATUSES = [
  'PENDING',
  'CONFIRMED',
  'IN_PRODUCTION',
  'QUALITY_CHECK',
  'READY',
  'DELIVERED',
  'CANCELLED',
];

export const PAYMENT_STATUSES = ['UNPAID', 'PARTIAL', 'PAID'];
export const ORDER_PRIORITIES = ['LOW', 'MEDIUM', 'HIGH', 'URGENT'];

const orderItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
    },
    unitPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    subtotal: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
    },
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Customer',
      required: true,
    },
    items: {
      type: [orderItemSchema],
      validate: [(v) => Array.isArray(v) && v.length > 0, 'Order must have at least one item'],
    },
    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    orderDate: {
      type: Date,
      default: Date.now,
    },
    deliveryDeadline: {
      type: Date,
      required: [true, 'Delivery deadline is required'],
    },
    priority: {
      type: String,
      enum: ORDER_PRIORITIES,
      default: 'MEDIUM',
    },
    status: {
      type: String,
      enum: ORDER_STATUSES,
      default: 'PENDING',
    },
    paymentStatus: {
      type: String,
      enum: PAYMENT_STATUSES,
      default: 'UNPAID',
    },
    notes: {
      type: String,
      trim: true,
      default: '',
    },
    cluster: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Cluster',
      required: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  { timestamps: true }
);

orderSchema.index({ cluster: 1, orderNumber: 1 }, { unique: true });
orderSchema.index({ cluster: 1, status: 1 });

const Order = mongoose.model('Order', orderSchema);
export default Order;
