import mongoose, { Schema, Document } from 'mongoose';

export type AuthProvider = 'email' | 'google' | 'github';
export type CreatorRole = 'creator' | 'admin';

export interface ICreator extends Document {
  handle: string;
  displayName: string;
  email: string;
  passwordHash?: string;
  resetPasswordTokenHash?: string;
  resetPasswordExpiresAt?: Date;
  authProvider: AuthProvider;
  providerId?: string;
  role: CreatorRole;
  verified: boolean;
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
    resetPasswordTokenHash: { type: String, select: false },
    resetPasswordExpiresAt: { type: Date, select: false },
    authProvider: { type: String, enum: ['email', 'google', 'github'], default: 'email' },
    providerId: { type: String },
    role: { type: String, enum: ['creator', 'admin'], default: 'creator' },
    verified: { type: Boolean, default: false },
    bio: { type: String, default: '', maxlength: 500 },
    avatarUrl: { type: String, default: '' },
    website: { type: String, default: '' },
    githubUrl: { type: String, default: '' },
  },
  { timestamps: true }
);

export const Creator = mongoose.model<ICreator>('Creator', CreatorSchema);
