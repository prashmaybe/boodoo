import mongoose, { Schema, Document, Types } from 'mongoose';
import {
  ATOMIC_LAYERS,
  SUPPORTED_STACKS,
  AtomicLayer,
  SupportedStack,
} from '../schemas/registry.schema.js';

export interface IComponentFile {
  path: string;
  target?: string;
  stack: SupportedStack;
}

export interface IComponent extends Document {
  name: string;
  version: string;
  isLatest: boolean;
  description: string;
  layer: AtomicLayer;
  stacks: SupportedStack[];
  repository: string;
  rawBaseUrl?: string;
  boodooVersion: string;
  license: string;
  keywords: string[];
  dependencies: Record<string, string>;
  files: IComponentFile[];
  previewUrl?: string;
  author: {
    name: string;
    github: string;
    url?: string;
  };
  owner: Types.ObjectId;
  downloads: number;
  createdAt: Date;
  updatedAt: Date;
}

const componentSchema = new Schema<IComponent>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      index: true,
    },
    version: { type: String, required: true },
    isLatest: { type: Boolean, default: true, index: true },
    description: { type: String, required: true },
    layer: { type: String, enum: ATOMIC_LAYERS, required: true, index: true },
    stacks: [{ type: String, enum: SUPPORTED_STACKS, required: true }],
    repository: { type: String, required: true },
    rawBaseUrl: { type: String },
    boodooVersion: { type: String, default: '>=3.0.0' },
    license: { type: String, default: 'MIT' },
    keywords: [{ type: String, index: true }],
    dependencies: { type: Schema.Types.Mixed, default: {} },
    files: [
      {
        path: { type: String, required: true },
        target: { type: String },
        stack: { type: String, enum: SUPPORTED_STACKS, required: true },
      },
    ],
    previewUrl: { type: String },
    author: {
      name: { type: String, required: true },
      github: { type: String, required: true },
      url: { type: String },
    },
    owner: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    downloads: { type: Number, default: 0 },
  },
  { timestamps: true }
);

componentSchema.index({ name: 1, version: 1 }, { unique: true });
componentSchema.index({ name: 'text', description: 'text', keywords: 'text' });

export const Component = mongoose.model<IComponent>('Component', componentSchema);
