import mongoose, { Schema, Document } from 'mongoose';

export interface IEmailVerificationToken extends Document {
  _id: string;
  token: string;
  expiresAt: Date;
  userId: string;
  createdAt: Date;
}

const EmailVerificationTokenSchema: Schema = new Schema({
  token: { type: String, required: true, unique: true },
  expiresAt: { type: Date, required: true },
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  createdAt: { type: Date, default: Date.now }
});

export const EmailVerificationToken = mongoose.model<IEmailVerificationToken>('EmailVerificationToken', EmailVerificationTokenSchema);