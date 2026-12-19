import prisma from '../libs/prismaClient.js';

const sendError = (res, status, message) =>
    res.status(status).json({
        error: message,
        status,
    });

export async function index(req, res) {

    const categoryId = req.query.categoryId ? Number(req.query.categoryId) : undefined;

    if (categoryId !== undefined && !Number.isInteger(categoryId)) {
        return sendError(res, 400, 'ID categoria non valido');
    }

    const subcategories = await prisma.category.findMany({
        select: {
            id: true,
            name: true,
            description: true,
            image: true,
            parentId: true,
            parent: {
                select: {
                    id: true,
                    name: true,
                },
            },
        },
        where: categoryId !== undefined ? { parentId: categoryId } : { parentId: { not: null } },
        orderBy: {
            name: 'asc',
        },
    });

    res.json(subcategories);
}
