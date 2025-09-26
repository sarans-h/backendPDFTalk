import { Schema, model, type Document, type Types } from 'mongoose';

export interface ISpace extends Document {
  _id: Types.ObjectId;
  name: string;
  description?: string;
  color?: string;
  icon?: string;
  ownerId: Types.ObjectId;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const SpaceSchema = new Schema<ISpace>(
  {
    name: {
      type: String,
      required: [true, 'Space name is required'],
      trim: true,
      maxlength: [100, 'Space name cannot exceed 100 characters']
    },
    description: {
      type: String,
      default: '',
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters']
    },
    color: {
      type: String,
      default: '#6B7280',
      match: [/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/, 'Invalid color format']
    },
    icon: {
      type: String,
      default: 'folder',
      maxlength: [50, 'Icon name cannot exceed 50 characters']
    },
    ownerId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Owner ID is required'],
      index: true
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true
    }
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret: any) => {
        ret.id = ret._id;
        delete ret._id;
        delete ret.__v;
        return ret;
      }
    }
  }
);

// Indexes for better performance
SpaceSchema.index({ ownerId: 1, isActive: 1 });
SpaceSchema.index({ ownerId: 1, name: 1 }, { unique: true });

// Virtual for file count
SpaceSchema.virtual('fileCount', {
  ref: 'File',
  localField: '_id',
  foreignField: 'spaceId',
  count: true,
  match: { isActive: true }
});

export const Space = model<ISpace>('Space', SpaceSchema);