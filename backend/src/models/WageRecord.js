import mongoose from 'mongoose';

const wageRecordSchema = new mongoose.Schema(
  {
    artisan: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Artisan',
      required: true,
    },
    wageType: {
      type: String,
      enum: ['DAILY', 'HOURLY', 'PIECE_RATE'],
      required: true,
    },
    periodStart: {
      type: String,
      default: '',
    },
    periodEnd: {
      type: String,
      default: '',
    },
    unitsOrDays: {
      type: Number,
      default: 0,
    },
    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    taskIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'ProductionTask' }],
    attendanceIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Attendance' }],
    status: {
      type: String,
      enum: ['CALCULATED', 'PAID'],
      default: 'CALCULATED',
    },
    paidAt: {
      type: Date,
    },
    calculatedBy: {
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

wageRecordSchema.index({ cluster: 1, artisan: 1, createdAt: -1 });

const WageRecord = mongoose.model('WageRecord', wageRecordSchema);
export default WageRecord;
