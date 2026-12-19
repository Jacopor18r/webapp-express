import prisma from '../libs/prismaClient.js';

const sendError = (res, status, message) =>
    res.status(status).json({
        error: message,
        status,
    });

const isStringValid = value => typeof value === 'string' && value.trim() !== '';

export async function index(req, res) {

    const categories = await prisma.category.findMany({
        select: {
            id: true,
            name: true,
            description: true,
            image: true,
        },
        where: {
            parentId: null,
        },
        orderBy: {
            name: 'asc',
        },
    });

    res.json(categories);
}

export async function show(req, res) {

    const id = Number(req.params.id);

    if (!Number.isInteger(id)) {
        return sendError(res, 400, 'ID categoria non valido');
    }

    const category = await prisma.category.findUnique({
        where: {
            id,
        },
        include: {
            parent: true,
            children: true,
            products: {
                where: {
                    isPublic: true,
                },
            },
        },
    });

    if (!category) {
        return sendError(res, 404, 'Categoria non trovata');
    }

    res.json(category);
}


// capire se tenerla e quindi aggiungere anche la update e destroy oppure no
export async function store(req, res) {

    const { name, description, parentId } = req.body;
    const image = req.file ? `uploads/${req.file.filename}` : null;

    if (!isStringValid(name)) {
        return sendError(res, 400, 'Il nome della categoria è obbligatorio');
    }

    const parentIdValue = parentId !== undefined && parentId !== null && parentId !== '' ? Number(parentId) : null;

    if (parentIdValue !== null) {
        if (!Number.isInteger(parentIdValue)) {
            return sendError(res, 400, 'ID categoria padre non valido');
        }

        const parent = await prisma.category.findUnique({
            where: {
                id: parentIdValue,
            },
        });

        if (!parent) {
            return sendError(res, 400, 'ID categoria padre non valido');
        }
    }

    const newCategory = await prisma.category.create({
        data: {
            name,
            description,
            image,
            parentId: parentIdValue,
        },
    });

    res.status(201).json(newCategory);
}
