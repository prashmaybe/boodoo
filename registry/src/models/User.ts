import mongoose, { Schema, Document } from 'mongoose';

export type AuthProvider = 'local' | 'github' | 'google';

export interface IUser extends Document {
  username: string;
  email: string;
  passwordHash?: string;
  githubHandle?: string;
  provider: AuthProvider;
  providerId?: string;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      match: /^[a-z0-9_-]{3,32}$/,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    passwordHash: {
      type: String,
    },
    githubHandle: {
      type: String,
      trim: true,
    },
    provider: {
      type: String,
      enum: ['local', 'github', 'google'],
      default: 'local',
    },
    providerId: {
      type: String,
      sparse: true,
    },
  },
  { timestamps: true }
);

export const User = mongoose.model<IUser>('User', userSchema);
