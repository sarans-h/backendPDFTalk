import mongoose, { Schema, Document } from 'mongoose';

export interface IRefreshToken extends Document {
  _id: string;
  token: string;
  userId: string;
  createdAt: Date;
}

const RefreshTokenSchema: Schema = new Schema({
  token: { type: String, required: true, unique: true },
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  createdAt: { type: Date, default: Date.now }
});

export const RefreshToken = mongoose.model<IRefreshToken>('RefreshToken', RefreshTokenSchema);