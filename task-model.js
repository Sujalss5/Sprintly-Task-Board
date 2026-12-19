import mongoose from 'mongoose';

const taskSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 120 },
  description: { type: String, trim: true, maxlength: 600, default: '' },
  status: { type: String, enum: ['backlog', 'doing', 'done'], default: 'backlog', index: true },
  priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium', index: true },
}, { timestamps: true, versionKey: false });

const Task = mongoose.models.Task ?? mongoose.model('Task', taskSchema);
const serialize = (doc) => {
  const item = doc.toObject ? doc.toObject() : doc;
  return { id: String(item._id ?? item.id), title: item.title, description: item.description ?? '', status: item.status, priority: item.priority, createdAt: item.createdAt, updatedAt: item.updatedAt };
};

export function createMongoRepository(model = Task) {
  return {
    async list(filters = {}) {
      const where = {};
      if (filters.status) where.status = filters.status;
      if (filters.priority) where.priority = filters.priority;
      if (filters.q) where.$or = [
        { title: { $regex: escapeRegex(filters.q), $options: 'i' } },
        { description: { $regex: escapeRegex(filters.q), $options: 'i' } },
      ];
      const docs = await model.find(where).sort({ updatedAt: -1 }).limit(250).lean();
      return docs.map(serialize);
    },
    async create(data) { return serialize(await model.create(data)); },
    async update(id, data) {
      const doc = await model.findByIdAndUpdate(id, data, { new: true, runValidators: true });
      return doc ? serialize(doc) : null;
    },
    async remove(id) { return Boolean(await model.findByIdAndDelete(id)); },
  };
}

function escapeRegex(value) { return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
