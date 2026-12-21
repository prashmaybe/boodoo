import mongoose, { Schema, Document } from 'mongoose';

export interface ICoreDownload extends Document {
  slug: string;
  downloads: number;
  lastDownloadedAt: Date;
}

const CoreDownloadSchema = new Schema<ICoreDownload>(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    downloads: { type: Number, default: 0, min: 0 },
    lastDownloadedAt: { type: Date, default: () => new Date() },
  },
  { timestamps: true }
);

export const CoreDownload = mongoose.model<ICoreDownload>('CoreDownload', CoreDownloadSchema);
