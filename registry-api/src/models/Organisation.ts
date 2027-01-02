import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IOrganisationInvite {
  email: string;
  token: string;
  invitedBy: Types.ObjectId;
  expiresAt: Date;
}

export type OrganisationPlan = 'free' | 'paid';

export interface IOrganisation extends Document {
  handle: string;
  name: string;
  description: string;
  avatarUrl: string;
  website?: string;
  plan: OrganisationPlan;
  ownerId: Types.ObjectId;
  members: Types.ObjectId[];
  pendingInvites: IOrganisationInvite[];
  createdAt: Date;
  updatedAt: Date;
}

const OrganisationSchema = new Schema<IOrganisation>(
  {
    handle: { type: String, required: true, unique: true, lowercase: true, trim: true },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    description: { type: String, default: '', maxlength: 500 },
    avatarUrl: { type: String, default: '' },
    website: { type: String, default: '' },
    plan: { type: String, enum: ['free', 'paid'], default: 'free' },
    ownerId: { type: Schema.Types.ObjectId, ref: 'Creator', required: true, index: true },
    members: [{ type: Schema.Types.ObjectId, ref: 'Creator', index: true }],
    pendingInvites: {
      type: [
        {
          email: { type: String, required: true, lowercase: true, trim: true },
          token: { type: String, required: true },
          invitedBy: { type: Schema.Types.ObjectId, ref: 'Creator', required: true },
          expiresAt: { type: Date, required: true },
        },
      ],
      default: [],
      select: false,
    },
  },
  { timestamps: true }
);

export const Organisation = mongoose.model<IOrganisation>('Organisation', OrganisationSchema);
