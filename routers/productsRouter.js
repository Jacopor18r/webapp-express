import express from 'express';
import prisma from '../libs/prismaClient.js';

const router = express.Router()

const sendError = (res, status, message) =>
    res.status(status).json({
        error: message,
        status,
    });

// INDEX
router.get('/', async (req, res) => {

    const limitProducts = req.query.limit;

    const products = await prisma.product.findMany({
        select: {
            id: true,
            title: true,
            description: false,
            price: true,
            isPublic: true,
        },
        where: {
            isPublic: true
        },
        take: limitProducts ? Number(limitProducts) : undefined,
    });

    res.json(products);
});

// SHOW
router.get('/:id', async (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id)) {
        return sendError(res, 400, 'Id prodotto non valido')
    }

    const product = await prisma.product.findUnique({
        where: {
            id,
        },
        include: {
            category: true,
            description: false,
        },
        omit: {
            categoryId: true,
        },
    });

    if (!product) {
        return sendError(res, 404, 'Prodotto non presente')
    }

    res.json(product);
});

// STORE
router.post('/', (req, res) => {
    const body = req.body;
    console.log(body);
    res.send('Creazione di un nuovo prodotto');
});

// UPDATE
router.put('/:id', (req, res) => {
    const idProduct = Number(req.params.id);
    res.send(`Modifica del prodotto ${idProduct}`);
});

// DESTROY
router.delete('/:id', (req, res) => {
    const idProduct = Number(req.params.id);
    res.send(`Eliminazione del prodotto ${idProduct}`);
});

export default router;

