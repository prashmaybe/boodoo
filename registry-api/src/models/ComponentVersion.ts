import mongoose, { Schema, Document, Types } from 'mongoose';

export interface ICheckItem {
  name: string;
  passed: boolean;
  message: string;
}

export interface IComponentVersion extends Document {
  componentId: Types.ObjectId;
  slug: string;
  version: string;
  minBoodooVersion: string;
  maxBoodooVersion: string;
  platforms: string[];
  dependencies: string[];
  changelog: string;
  schemaJson: Record<string, unknown>;
  files: Record<string, string>;
  checkStatus: 'passed' | 'failed';
  checkReport: ICheckItem[];
  publishedAt: Date;
}

const CheckItemSchema = new Schema<ICheckItem>(
  {
    name: { type: String, required: true },
    passed: { type: Boolean, required: true },
    message: { type: String, required: true },
  },
  { _id: false }
);

const ComponentVersionSchema = new Schema<IComponentVersion>(
  {
    componentId: { type: Schema.Types.ObjectId, ref: 'Component', required: true, index: true },
    slug: { type: String, required: true, index: true },
    version: { type: String, required: true },
    minBoodooVersion: { type: String, required: true },
    maxBoodooVersion: { type: String, required: true },
    platforms: { type: [String], required: true },
    dependencies: { type: [String], default: [] },
    changelog: { type: String, default: '' },
    schemaJson: { type: Schema.Types.Mixed, required: true },
    files: { type: Schema.Types.Mixed, default: {} },
    checkStatus: { type: String, enum: ['passed', 'failed'], required: true },
    checkReport: { type: [CheckItemSchema], default: [] },
    publishedAt: { type: Date, default: () => new Date() },
  },
  { timestamps: false }
);

ComponentVersionSchema.index({ componentId: 1, version: 1 }, { unique: true });

export const ComponentVersion = mongoose.model<IComponentVersion>(
  'ComponentVersion',
  ComponentVersionSchema
);
