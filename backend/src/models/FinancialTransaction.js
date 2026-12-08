import mongoose from 'mongoose';

const financialTransactionSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ['REVENUE', 'EXPENSE', 'WAGE_PAYMENT', 'PURCHASE'],
      required: true,
    },
    amount: {
      type: Number,
      required: true,
    },
    referenceType: {
      type: String,
      trim: true,
      default: '',
    },
    referenceId: {
      type: String,
      trim: true,
      default: '',
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    date: {
      type: Date,
      default: Date.now,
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

financialTransactionSchema.index({ cluster: 1, date: -1 });

const FinancialTransaction = mongoose.model('FinancialTransaction', financialTransactionSchema);
export default FinancialTransaction;
