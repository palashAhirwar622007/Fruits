import { Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import { Fruit } from '../models/Fruit';

/**
 * Helper to verify that MongoDB is connected before querying
 */
const isDbConnected = (): boolean => {
  return mongoose.connection.readyState === 1;
};

/**
 * Computes a deterministic integer index for a date string and collection size.
 * Uses a stable 32-bit polynomial rolling hash.
 */
const getDeterministicDateIndex = (dateString: string, count: number): number => {
  if (count <= 1) return 0;
  let hash = 0;
  for (let i = 0; i < dateString.length; i++) {
    hash = (hash << 5) - hash + dateString.charCodeAt(i);
    hash |= 0; // Convert to 32-bit integer
  }
  return Math.abs(hash) % count;
};

/**
 * GET /api/fruits
 * Returns all fruits from the database sorted by name.
 */
export const getAllFruits = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!isDbConnected()) {
      res.status(503).json({
        success: false,
        message: 'Database is not connected',
        dbState: mongoose.connection.readyState,
      });
      return;
    }

    const fruits = await Fruit.find().sort({ name: 1 }).lean();
    res.status(200).json({
      success: true,
      count: fruits.length,
      data: fruits,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/fruits/daily
 * Deterministically picks a Fruit of the Day based on the current UTC date.
 * Stable across all users on the same calendar day (UTC).
 */
export const getDailyFruit = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!isDbConnected()) {
      res.status(503).json({
        success: false,
        message: 'Database is not connected',
        dbState: mongoose.connection.readyState,
      });
      return;
    }

    // Sort deterministically by slug
    const fruits = await Fruit.find().sort({ slug: 1 }).lean();

    if (!fruits.length) {
      res.status(404).json({
        success: false,
        message: 'No fruit documents found in database',
      });
      return;
    }

    // Compute UTC date key: YYYY-MM-DD
    const now = new Date();
    const utcDateString = `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, '0')}-${String(now.getUTCDate()).padStart(2, '0')}`;

    const dailyIndex = getDeterministicDateIndex(utcDateString, fruits.length);
    const dailyFruit = fruits[dailyIndex];

    res.status(200).json({
      success: true,
      date: utcDateString,
      dailyIndex,
      totalFruits: fruits.length,
      data: dailyFruit,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/fruits/:slug
 * Fetches a single fruit document by its unique slug (case-insensitive).
 */
export const getFruitBySlug = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!isDbConnected()) {
      res.status(503).json({
        success: false,
        message: 'Database is not connected',
        dbState: mongoose.connection.readyState,
      });
      return;
    }

    const { slug } = req.params as { slug: string };
    if (!slug) {
      res.status(400).json({
        success: false,
        message: 'Fruit slug parameter is required',
      });
      return;
    }

    const fruit = await Fruit.findOne({ slug: slug.toLowerCase().trim() }).lean();

    if (!fruit) {
      res.status(404).json({
        success: false,
        message: `Fruit with slug '${slug}' not found`,
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: fruit,
    });
  } catch (error) {
    next(error);
  }
};
