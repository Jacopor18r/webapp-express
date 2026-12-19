import path from 'path';
import prisma from '../libs/prismaClient.js';
import fs from 'fs/promises';

const sendError = (res, status, message) =>
    res.status(status).json({
        error: message,
        status,
    });

const isStringValid = value => typeof value === 'string' && value.trim() !== '';

export async function index(req, res) {

    const limitProducts = req.query.limit;
    const categoryId = req.query.categoryId ? Number(req.query.categoryId) : undefined;
    const isOwnerReq = req.auth?.payload.sub === process.env.OWNER_ID;

    if (categoryId !== undefined && !Number.isInteger(categoryId)) {
        return sendError(res, 400, 'ID categoria non valido');
    }

    const products = await prisma.product.findMany({
        select: {
            id: true,
            title: true,
            description: true,
            price: true,
            isPublic: true,
            isAvailable: true,
            image: true,
        },
        where: {
            ...(isOwnerReq ? {} : { isPublic: true }),
            ...(categoryId !== undefined ? { categoryId } : {}),
        },
        take: limitProducts ? Number(limitProducts) : undefined,
        orderBy: {
            id: 'desc'
        }
    });

    res.json(products);
}

export async function show(req, res) {

    const id = Number(req.params.id);
    const isOwnerReq = req.auth?.payload.sub === process.env.OWNER_ID;

    if (!Number.isInteger(id)) {
        return sendError(res, 400, 'ID prodotto non valido');
    }

    const product = await prisma.product.findUnique({
        where: {
            id,
        },
        include: {
            category: {
                include: {
                    parent: true,
                },
            },
        },
        omit: {
            categoryId: true,
        },
    });

    if (!product || (!product.isPublic && !isOwnerReq)) {
        return sendError(res, 404, 'Prodotto non trovato');
    }

    res.json(product);
}

export async function store(req, res) {

    const { title, description, price, isPublic, isAvailable, categoryId } = req.body;
    const image = req.file ? `uploads/${req.file.filename}` : null;

    if (!isStringValid(title) || !isStringValid(description)) {
        return sendError(res, 400, 'Titolo e descrizione sono obbligatori');
    }

    const category = await prisma.category.findUnique({
        where: {
            id: Number(categoryId),
        },
    });

    if (!category) {
        return sendError(res, 400, 'ID categoria non valido');
    }

    const newProduct = await prisma.product.create({
        data: {
            title,
            description,
            price,
            isPublic: isPublic === "true",
            isAvailable: isAvailable === "true",
            categoryId: Number(categoryId),
            image,
        },
    });

    res.status(201).json(newProduct);
}

export async function update(req, res) {

    const id = Number(req.params.id);

    const { title, description, price, isPublic, isAvailable, categoryId } = req.body;
    const image = req.file ? `uploads/${req.file.filename}` : undefined;

    if (categoryId !== undefined) {
        const category = await prisma.category.findUnique({
            where: {
                id: Number(categoryId),
            },
        });

        if (!category) {
            return sendError(res, 400, 'ID categoria non valido');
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
            isPublic: isPublic ? isPublic === "true" : undefined,
            isAvailable: isAvailable ? isAvailable === "true" : undefined,
            categoryId: categoryId ? Number(categoryId) : undefined,
            image,
        },
    });

    res.json(updatedProduct);
}

export async function destroy(req, res) {

    const id = Number(req.params.id);

    if (!Number.isInteger(id)) {
        return sendError(res, 400, 'ID prodotto non valido');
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

    if (product.image) {
        await fs.unlink(path.join(process.cwd(), 'public', product.image));
    }

    res.sendStatus(204);
}

