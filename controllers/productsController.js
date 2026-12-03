import prisma from '../libs/prismaClient.js';

const sendError = (res, status, message) =>
    res.status(status).json({
        error: message,
        status,
    });

const isStringValid = value => typeof value === 'string' && value.trim() !== '';

export async function index(req, res) {

    const limitProducts = req.query.limit;
    const categoryId = req.query.categoryId ? Number(req.query.categoryId) : undefined;

    const where = {
        isPublic: true
    };

    if (categoryId !== undefined) {

        if (!Number.isInteger(categoryId)) {
            return sendError(res, 400, 'Id categoria non valido');
        }

        const category = await prisma.category.findUnique({
            where: {
                id: categoryId,
            },
            include: {
                children: true,
            },
        });

        if (!category) {
            return sendError(res, 404, 'Categoria non presente');
        }

        where.categoryId = {
            in: [category.id, ...category.children.map(child => child.id)],
        };
    }

    const products = await prisma.product.findMany({
        select: {
            id: true,
            title: true,
            description: true,
            price: true,
            isPublic: true,
            category: {
                select: {
                    id: true,
                    name: true,
                },
            },
        },
        where,
        take: limitProducts ? Number(limitProducts) : undefined,
    });

    res.json(products);
}

export async function show(req, res) {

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
        },
        omit: {
            categoryId: true,
        },
    });

    if (!product) {
        return sendError(res, 404, 'Prodotto non presente')
    }

    res.json(product);
}

export async function store(req, res) {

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
}

export async function update(req, res) {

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
}

export async function destroy(req, res) {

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
}




