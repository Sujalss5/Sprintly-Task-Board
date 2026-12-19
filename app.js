import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const allowedStatuses = new Set(['backlog', 'doing', 'done']);
const allowedPriorities = new Set(['low', 'medium', 'high']);
const idPattern = /^[a-f\d]{24}$/i;

export function validateTask(input, partial = false) {
  const errors = {};
  const result = {};
  if (!partial || Object.hasOwn(input, 'title')) {
    const title = typeof input.title === 'string' ? input.title.trim() : '';
    if (!title) errors.title = 'A title is required.';
    else if (title.length > 120) errors.title = 'Title must be 120 characters or fewer.';
    else result.title = title;
  }
  if (!partial || Object.hasOwn(input, 'description')) {
    const description = typeof input.description === 'string' ? input.description.trim() : '';
    if (description.length > 600) errors.description = 'Description must be 600 characters or fewer.';
    else result.description = description;
  }
  if (!partial || Object.hasOwn(input, 'status')) {
    const status = input.status ?? 'backlog';
    if (!allowedStatuses.has(status)) errors.status = 'Choose Backlog, In progress, or Done.';
    else result.status = status;
  }
  if (!partial || Object.hasOwn(input, 'priority')) {
    const priority = input.priority ?? 'medium';
    if (!allowedPriorities.has(priority)) errors.priority = 'Choose Low, Medium, or High.';
    else result.priority = priority;
  }
  return Object.keys(errors).length ? { errors } : { value: result };
}

export function createApp({ repository, getDbState = () => 'disconnected', serveClient = false } = {}) {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '32kb' }));
  const requireRepository = (_req, res, next) => {
    if (!repository) return res.status(503).json({ error: 'Database is not configured. Set MONGO_URI to enable server persistence.' });
    next();
  };

  app.get('/api/health', (_req, res) => res.json({ ok: true, database: getDbState() }));
  app.get('/api/tasks', requireRepository, async (req, res, next) => {
    try {
      const query = {};
      if (req.query.status && allowedStatuses.has(req.query.status)) query.status = req.query.status;
      if (req.query.priority && allowedPriorities.has(req.query.priority)) query.priority = req.query.priority;
      if (typeof req.query.q === 'string' && req.query.q.trim()) query.q = req.query.q.trim().slice(0, 120);
      res.json({ tasks: await repository.list(query) });
    } catch (error) { next(error); }
  });
  app.post('/api/tasks', requireRepository, async (req, res, next) => {
    const checked = validateTask(req.body ?? {});
    if (checked.errors) return res.status(400).json({ error: 'Please check the task details.', fields: checked.errors });
    try { res.status(201).json({ task: await repository.create(checked.value) }); }
    catch (error) { next(error); }
  });
  app.patch('/api/tasks/:id', requireRepository, async (req, res, next) => {
    if (!idPattern.test(req.params.id)) return res.status(400).json({ error: 'Invalid task ID.' });
    const checked = validateTask(req.body ?? {}, true);
    if (checked.errors) return res.status(400).json({ error: 'Please check the task details.', fields: checked.errors });
    if (!Object.keys(checked.value ?? {}).length) return res.status(400).json({ error: 'Provide at least one field to update.' });
    try {
      const task = await repository.update(req.params.id, checked.value);
      if (!task) return res.status(404).json({ error: 'Task not found.' });
      res.json({ task });
    } catch (error) { next(error); }
  });
  app.delete('/api/tasks/:id', requireRepository, async (req, res, next) => {
    if (!idPattern.test(req.params.id)) return res.status(400).json({ error: 'Invalid task ID.' });
    try {
      const deleted = await repository.remove(req.params.id);
      if (!deleted) return res.status(404).json({ error: 'Task not found.' });
      res.status(204).end();
    } catch (error) { next(error); }
  });

  if (serveClient) {
    const dist = path.resolve(__dirname, '../dist');
    app.use(express.static(dist));
    app.use((req, res, next) => {
      if (req.method !== 'GET' || req.path.startsWith('/api/')) return next();
      res.sendFile(path.join(dist, 'index.html'));
    });
  }
  app.use('/api', (_req, res) => res.status(404).json({ error: 'API route not found.' }));
  app.use((error, _req, res, _next) => {
    if (error?.type === 'entity.parse.failed') return res.status(400).json({ error: 'Request body must be valid JSON.' });
    console.error(error);
    res.status(500).json({ error: 'Something went wrong. Please try again.' });
  });
  return app;
}
