import mongoose from 'mongoose';

export const EXPENSE_CATEGORIES = [
  'RAW_MATERIALS',
  'UTILITIES',
  'TRANSPORT',
  'MAINTENANCE',
  'PACKAGING',
  'OTHER',
];

const expenseSchema = new mongoose.Schema(
  {
    category: {
      type: String,
      enum: EXPENSE_CATEGORIES,
      default: 'OTHER',
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0.01,
    },
    date: {
      type: Date,
      default: Date.now,
    },
    reference: {
      type: String,
      trim: true,
      default: '',
    },
    createdBy: {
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

expenseSchema.index({ cluster: 1, date: -1 });

const Expense = mongoose.model('Expense', expenseSchema);
export default Expense;
