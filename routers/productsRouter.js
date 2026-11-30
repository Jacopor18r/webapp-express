import express from 'express';
import { destroy, index, show, store, update } from '../controllers/productsController.js';

const router = express.Router()

// INDEX
router.get('/', index);

// SHOW
router.get('/:id', show);

// STORE
router.post('/', store);

// UPDATE
router.put('/:id', update);

// DESTROY
router.delete('/:id', destroy);

export default router;

