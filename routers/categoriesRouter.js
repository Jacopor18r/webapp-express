import express from 'express';
import { index, show, store } from '../controllers/categoriesController.js';
import upload from '../Middlewares/upload.js';
import { checkJwt, isOwner } from '../Middlewares/auth.js';

const router = express.Router();

// INDEX
router.get('/', index);

// SHOW
router.get('/:id', show);

// STORE
router.post('/', checkJwt, isOwner, upload.single('image'), store);

export default router;
