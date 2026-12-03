import { Router } from 'express';
import {
  getAllFruits,
  getDailyFruit,
  getFruitBySlug,
} from '../controllers/fruit.controller';

const router = Router();

// 1. Get all fruits
router.get('/', getAllFruits);

// 2. Get deterministic Fruit of the Day (must be before /:slug)
router.get('/daily', getDailyFruit);

// 3. Get fruit by slug
router.get('/:slug', getFruitBySlug);

export default router;
