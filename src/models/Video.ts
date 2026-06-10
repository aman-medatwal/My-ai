import mongoose, { Schema, Document } from 'mongoose';

export interface IVideo extends Document {
  prompt: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  videoUrl?: string;
  jobId: string;
  createdAt: Date;
}

const VideoSchema: Schema = new Schema({
  prompt: { type: String, required: true },
  status: { type: String, enum: ['pending', 'processing', 'completed', 'failed'], default: 'pending' },
  videoUrl: { type: String },
  jobId: { type: String, required: true, unique: true },
  createdAt: { type: Date, default: Date.now }
});

// Check if the model is already compiled to avoid overwriting error in development
export default mongoose.models.Video || mongoose.model<IVideo>('Video', VideoSchema);
