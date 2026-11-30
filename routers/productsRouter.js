import express from 'express';
import prisma from '../libs/prismaClient.js';

const router = express.Router()

const sendError = (res, status, message) =>
    res.status(status).json({
        error: message,
        status,
    });

const isStringValid = value => typeof value === 'string' && value.trim() !== '';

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
router.post('/', async (req, res) => {
    const { title, description, price, isPublic, categoryId } = req.body;

    if (!isStringValid(title) || !isStringValid(description)) {
        return sendError(res, 400, 'Titolo e Descrizione obbligatori');
    }

    const category = await prisma.category.findUnique({
        where: {
            id: categoryId,
        },
    });

    if (!category) {
        return sendError(res, 400, 'Id categoria non valido');
    }

    const newProduct = await prisma.product.create({
        data: {
            title,
            description,
            price,
            isPublic,
            categoryId,
        },
    });

    res.status(201).json(newProduct);
});

// UPDATE
router.put('/:id', async (req, res) => {
    const id = Number(req.params.id);

    const { title, description, price, isPublic, categoryId } = req.body;

    if (categoryId !== undefined) {
        const category = await prisma.category.findUnique({
            where: {
                id: categoryId,
            },
        });

        if (!category) {
            sendError(res, 400, 'Id categoria non valido');
            return;
        }
    }

    const updatedProduct = await prisma.product.update({
        where: {
            id,
        },
        data: {
            title,
            description,
            price,
            isPublic,
            categoryId,
        },
    });

    res.json(updatedProduct);
});

// DESTROY
router.delete('/:id', async (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id)) {
        return sendError(res, 400, 'Id prodotto non valido');
    }

    const product = await prisma.product.findUnique({
        where: {
            id,
        },
    });

    if (!product) {
        return sendError(res, 404, 'Prodotto non trovato');
    }

    await prisma.product.delete({
        where: {
            id,
        },
    });

    res.sendStatus(204);
});

export default router;

