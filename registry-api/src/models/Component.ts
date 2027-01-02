import mongoose, { Schema, Document, Types } from 'mongoose';

export type SupportedPlatform = 'html' | 'js' | 'react' | 'vue' | 'react-native';

export const VALID_LAYERS = [
  'atom',
  'molecule',
  'organism',
  'page-template',
  'multi-page-template',
  'email-template',
  'other',
] as const;

export type ComponentLayer = (typeof VALID_LAYERS)[number];

export function normalizeLayer(raw?: unknown): ComponentLayer {
  const val = typeof raw === 'string' ? raw.trim().toLowerCase() : '';
  return (VALID_LAYERS as readonly string[]).includes(val) ? (val as ComponentLayer) : 'other';
}

export interface IComponentVariant {
  description?: string;
  files: string[];
}

export interface IComponent extends Document {
  slug: string;
  creatorId: Types.ObjectId;
  organisationId?: Types.ObjectId;
  title: string;
  description: string;
  category: string;
  keywords: string[];
  repoUrl: string;
  platforms: SupportedPlatform[];
  variants?: Record<string, IComponentVariant>;
  dependencies: string[];
  installs: number;
  weeklyInstalls: number;
  ratingAvg: number;
  ratingCount: number;
  latestVersion: string;
  versionCount: number;
  status: 'live' | 'removed';
  visibility: 'public' | 'private';
  publishedAt: Date;
  updatedAt: Date;
}

const ComponentSchema = new Schema<IComponent>(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    creatorId: { type: Schema.Types.ObjectId, ref: 'Creator', required: true, index: true },
    organisationId: { type: Schema.Types.ObjectId, ref: 'Organisation', index: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    category: { type: String, enum: VALID_LAYERS, default: 'other', index: true },
    keywords: { type: [String], default: [] },
    repoUrl: { type: String, required: true, trim: true },
    platforms: {
      type: [String],
      enum: ['html', 'js', 'react', 'vue', 'react-native'],
      required: true,
    },
    variants: {
      type: Schema.Types.Mixed,
      default: undefined,
    },
    dependencies: { type: [String], default: [] },
    installs: { type: Number, default: 0, index: true },
    weeklyInstalls: { type: Number, default: 0 },
    ratingAvg: { type: Number, default: 0 },
    ratingCount: { type: Number, default: 0 },
    latestVersion: { type: String, required: true },
    versionCount: { type: Number, default: 1 },
    status: { type: String, enum: ['live', 'removed'], default: 'live', index: true },
    visibility: { type: String, enum: ['public', 'private'], default: 'public', index: true },
    publishedAt: { type: Date, default: () => new Date() },
  },
  { timestamps: true }
);

ComponentSchema.index({ title: 'text', description: 'text', keywords: 'text', slug: 'text' });

export const Component = mongoose.model<IComponent>('Component', ComponentSchema);
