import mongoose from 'mongoose';

export const CUSTOMER_TYPES = ['RETAIL', 'WHOLESALE', 'BOUTIQUE', 'EXPORT', 'INSTITUTIONAL'];

const customerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Customer name is required'],
      trim: true,
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: '',
    },
    address: {
      type: String,
      trim: true,
      default: '',
    },
    customerType: {
      type: String,
      enum: CUSTOMER_TYPES,
      default: 'RETAIL',
    },
    cluster: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Cluster',
      required: true,
    },
  },
  { timestamps: true }
);

customerSchema.index({ cluster: 1, name: 1 });

const Customer = mongoose.model('Customer', customerSchema);
export default Customer;
