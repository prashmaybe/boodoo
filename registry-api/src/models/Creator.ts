import mongoose, { Schema, Document } from 'mongoose';

export type AuthProvider = 'email' | 'google' | 'github';

export interface ICreator extends Document {
  handle: string;
  displayName: string;
  email: string;
  passwordHash?: string;
  authProvider: AuthProvider;
  providerId?: string;
  bio: string;
  avatarUrl: string;
  website?: string;
  githubUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

const CreatorSchema = new Schema<ICreator>(
  {
    handle: { type: String, required: true, unique: true, lowercase: true, trim: true },
    displayName: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, select: false },
    authProvider: { type: String, enum: ['email', 'google', 'github'], default: 'email' },
    providerId: { type: String },
    bio: { type: String, default: '', maxlength: 500 },
    avatarUrl: { type: String, default: '' },
    website: { type: String, default: '' },
    githubUrl: { type: String, default: '' },
  },
  { timestamps: true }
);

export const Creator = mongoose.model<ICreator>('Creator', CreatorSchema);
