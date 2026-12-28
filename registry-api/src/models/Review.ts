import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IReview extends Document {
  componentId: Types.ObjectId;
  creatorId: Types.ObjectId;
  rating: number;
  comment: string;
  createdAt: Date;
  updatedAt: Date;
}

const ReviewSchema = new Schema<IReview>(
  {
    componentId: { type: Schema.Types.ObjectId, ref: 'Component', required: true, index: true },
    creatorId: { type: Schema.Types.ObjectId, ref: 'Creator', required: true, index: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, default: '', maxlength: 1000, trim: true },
  },
  { timestamps: true }
);

ReviewSchema.index({ componentId: 1, creatorId: 1 }, { unique: true });

export const Review = mongoose.model<IReview>('Review', ReviewSchema);
