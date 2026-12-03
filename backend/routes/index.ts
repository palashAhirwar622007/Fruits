import { Router } from 'express';
import healthRoutes from './health.routes';
import fruitRoutes from './fruit.routes';

const router = Router();

// Mount health and general test routes
router.use('/', healthRoutes);

// Mount fruit resource test routes
router.use('/fruits', fruitRoutes);

export default router;
