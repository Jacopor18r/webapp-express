import express from 'express';
import { index, show, store } from '../controllers/categoriesController.js';

const router = express.Router();

// INDEX
router.get('/', index);

// SHOW
router.get('/:id', show);

// STORE
router.post('/', store);

export default router;
