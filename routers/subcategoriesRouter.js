import express from 'express';
import { index } from '../controllers/subcategoriesController.js';

const router = express.Router();

// INDEX
router.get('/', index);

export default router;
