import express from 'express';

const router = express.Router();

// Placeholder routes
router.get('/', (req: any, res: any) => {
  res.json({ message: 'User routes' });
});

export default router;
