import mongoose from 'mongoose';

export const NOTIFICATION_TYPES = [
  'NEW_ORDER',
  'LOW_INVENTORY',
  'PURCHASE_ARRIVAL',
  'PRODUCTION_DELAY',
  'TASK_ASSIGNMENT',
  'QUALITY_REJECTION',
  'PENDING_PAYMENT',
];

const notificationSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: NOTIFICATION_TYPES,
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    message: {
      type: String,
      required: true,
      trim: true,
    },
    isRead: {
      type: Boolean,
      default: false,
    },
    targetRole: {
      type: String,
      default: 'ALL',
    },
    cluster: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Cluster',
      required: true,
    },
  },
  { timestamps: true }
);

notificationSchema.index({ cluster: 1, createdAt: -1 });

const Notification = mongoose.model('Notification', notificationSchema);
export default Notification;
