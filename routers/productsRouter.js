import express from 'express';
import { destroy, index, show, store, update } from '../controllers/productsController.js';
import upload from '../Middlewares/upload.js';
import { checkJwt, isOwner, optionalJWT } from '../Middlewares/auth.js';

const router = express.Router()

// INDEX
router.get('/', optionalJWT, index);

// SHOW
router.get('/:id', optionalJWT, show);

// STORE
router.post('/', checkJwt, isOwner, upload.single('image'), store);

// UPDATE
router.patch('/:id', checkJwt, isOwner, upload.single('image'), update);

// DESTROY
router.delete('/:id', checkJwt, isOwner, destroy);

export default router;

