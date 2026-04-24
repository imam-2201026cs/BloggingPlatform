import mongoose from 'mongoose';

const postSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  body: { type: String, required: true },
  image_url: { type: String, default: '' },
  author_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  summary: { type: String, default: '' },
  tags: [{ type: String, trim: true }],
  published: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

postSchema.pre('save', function (next) {
  this.updatedAt = Date.now();
  next();
});

postSchema.index({ title: 'text', body: 'text', summary: 'text' });

export default mongoose.model('Post', postSchema);
