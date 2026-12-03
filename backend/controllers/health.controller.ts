import { Request, Response } from 'express';
import mongoose from 'mongoose';

const connectionStates: Record<number, string> = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

export const getHealth = (req: Request, res: Response) => {
  const dbState = mongoose.connection.readyState;

  res.status(200).json({
    status: 'ok',
    message: 'Express backend is healthy and running',
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.floor(process.uptime()),
    database: {
      status: connectionStates[dbState] || 'unknown',
      connected: dbState === 1,
    },
  });
};

export const getTest = (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: 'Test endpoint is responding as expected!',
    query: req.query,
    receivedAt: new Date().toISOString(),
  });
};
