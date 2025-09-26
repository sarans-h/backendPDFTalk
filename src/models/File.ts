import mongoose, { Schema, Document } from 'mongoose';

export interface IFile extends Document {
  _id: string;
  originalName: string;
  fileName: string;
  filePath: string;
  fileSize: number;
  mimeType: string;
  fileType: 'pdf' | 'doc' | 'docx';
  uploadedBy: string; // User ID who uploaded the file
  spaceId?: string; // Space ID (optional for backward compatibility)
  uploadedAt: Date;
  isActive: boolean;
  tags?: string[];
  description?: string;
}

const FileSchema: Schema = new Schema({
  originalName: { 
    type: String, 
    required: true,
    trim: true
  },
  fileName: { 
    type: String, 
    required: true,
    unique: true // Ensure unique file names
  },
  filePath: { 
    type: String, 
    required: true 
  },
  fileSize: { 
    type: Number, 
    required: true,
    min: 0
  },
  mimeType: { 
    type: String, 
    required: true 
  },
  fileType: { 
    type: String, 
    enum: ['pdf', 'doc', 'docx'],
    required: true 
  },
  uploadedBy: { 
    type: Schema.Types.ObjectId, 
    ref: 'User', 
    required: true,
    index: true // Index for faster queries by user
  },
  spaceId: {
    type: Schema.Types.ObjectId,
    ref: 'Space',
    required: false, // Optional for backward compatibility
    index: true // Index for space-based queries
  },
  uploadedAt: { 
    type: Date, 
    default: Date.now,
    index: true // Index for sorting by upload date
  },
  isActive: { 
    type: Boolean, 
    default: true 
  },
  tags: [{ 
    type: String, 
    trim: true 
  }],
  description: { 
    type: String, 
    trim: true,
    maxlength: 500
  }
});

// Compound indexes for efficient queries
FileSchema.index({ uploadedBy: 1, uploadedAt: -1 });
FileSchema.index({ uploadedBy: 1, isActive: 1 });
FileSchema.index({ uploadedBy: 1, spaceId: 1, isActive: 1 });
FileSchema.index({ spaceId: 1, uploadedAt: -1 });

// Virtual for file URL (if needed for serving files)
FileSchema.virtual('fileUrl').get(function() {
  return `/api/v1/files/download/${this['fileName']}`;
});

export const File = mongoose.model<IFile>('File', FileSchema);