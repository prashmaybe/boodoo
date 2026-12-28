import mongoose, { Schema, Document, Types } from 'mongoose';

export type ReportReason = 'broken' | 'outdated' | 'unsafe' | 'other';
export type ReportStatus = 'open' | 'reviewed' | 'resolved' | 'dismissed';

export interface IReport extends Document {
  componentId: Types.ObjectId;
  slug: string;
  reporterId: Types.ObjectId;
  reason: ReportReason;
  details: string;
  status: ReportStatus;
  createdAt: Date;
  updatedAt: Date;
}

const ReportSchema = new Schema<IReport>(
  {
    componentId: { type: Schema.Types.ObjectId, ref: 'Component', required: true, index: true },
    slug: { type: String, required: true, index: true },
    reporterId: { type: Schema.Types.ObjectId, ref: 'Creator', required: true },
    reason: {
      type: String,
      enum: ['broken', 'outdated', 'unsafe', 'other'],
      required: true,
    },
    details: { type: String, default: '', maxlength: 1000, trim: true },
    status: {
      type: String,
      enum: ['open', 'reviewed', 'resolved', 'dismissed'],
      default: 'open',
      index: true,
    },
  },
  { timestamps: true }
);

export const Report = mongoose.model<IReport>('Report', ReportSchema);
