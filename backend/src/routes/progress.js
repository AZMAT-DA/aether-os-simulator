import { Router } from 'express';
import Progress from '../models/Progress.js';

const router = Router();
const validId = (id) => /^[A-Za-z0-9_-]{1,64}$/.test(id);

router.get('/:learnerId', async (req, res) => {
  if (!validId(req.params.learnerId)) return res.status(400).json({ error: 'Invalid learner id.' });
  const doc = await Progress.findOne({ learnerId: req.params.learnerId }).lean();
  res.json(doc || { learnerId: req.params.learnerId, done: {}, bookmarks: [] });
});

router.put('/:learnerId', async (req, res) => {
  if (!validId(req.params.learnerId)) return res.status(400).json({ error: 'Invalid learner id.' });
  const { done = {}, bookmarks = [] } = req.body || {};
  if (typeof done !== 'object' || !Array.isArray(bookmarks)) return res.status(400).json({ error: 'Invalid body.' });
  const doc = await Progress.findOneAndUpdate(
    { learnerId: req.params.learnerId },
    { done, bookmarks: bookmarks.map(String) },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  ).lean();
  res.json(doc);
});

export default router;
