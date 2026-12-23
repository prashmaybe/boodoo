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
  title: string;
  description: string;
  category: string;
  keywords: string[];
  repoUrl: string;
  platforms: SupportedPlatform[];
  variants?: Record<string, IComponentVariant>;
  latestVersion: string;
  versionCount: number;
  status: 'live' | 'removed';
  publishedAt: Date;
  updatedAt: Date;
}

const ComponentSchema = new Schema<IComponent>(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    creatorId: { type: Schema.Types.ObjectId, ref: 'Creator', required: true, index: true },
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
    latestVersion: { type: String, required: true },
    versionCount: { type: Number, default: 1 },
    status: { type: String, enum: ['live', 'removed'], default: 'live', index: true },
    publishedAt: { type: Date, default: () => new Date() },
  },
  { timestamps: true }
);

ComponentSchema.index({ title: 'text', description: 'text', keywords: 'text', slug: 'text' });

export const Component = mongoose.model<IComponent>('Component', ComponentSchema);
