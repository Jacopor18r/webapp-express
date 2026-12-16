import express from 'express';
import { destroy, index, show, store, update } from '../controllers/productsController.js';
import upload from '../Middlewares/upload.js';

const router = express.Router()

// INDEX
router.get('/', index);

// SHOW
router.get('/:id', show);

// STORE
router.post('/', upload.single('image'), store);

// UPDATE
router.patch('/:id', upload.single('image'), update);

// DESTROY
router.delete('/:id', destroy);

export default router;

