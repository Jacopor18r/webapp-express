import { faker } from "@faker-js/faker";
import prisma from "../libs/prismaClient.js";

async function main() {
    console.log("Seeder avviato");

    await prisma.product.deleteMany();
    await prisma.category.deleteMany();

    const categoriesNames = faker.helpers
        .uniqueArray(faker.commerce.department, 5)
        .map((name) => ({ name }));

    await prisma.category.createMany({
        data: categoriesNames
    });

    const parents = await prisma.category.findMany();

    const leafCategories = [];

    for (let parentIndex = 0; parentIndex < parents.length; parentIndex++) {
        const parent = parents[parentIndex];
        const childrenNames = faker.helpers.uniqueArray(faker.commerce.department, 3);

        for (let childIndex = 0; childIndex < childrenNames.length; childIndex++) {
            const child = await prisma.category.create({
                data: {
                    name: parent.name + ' - ' + childrenNames[childIndex],
                    description: faker.commerce.productDescription(),
                    parentId: parent.id,
                },
            });

            leafCategories.push(child);
        }
    }

    const products = [];
    for (let index = 0; index < 30; index++) {
        products.push({
            title: faker.lorem.sentence({ min: 4, max: 8 }),
            description: faker.lorem.paragraphs({ min: 3, max: 8 }),
            price: Number(faker.commerce.price({ min: 20, max: 900 })),
            isPublic: faker.datatype.boolean(),
            isAvailable: faker.datatype.boolean(),
            categoryId: faker.helpers.arrayElement(leafCategories).id,
        })
    }

    await prisma.product.createMany({
        data: products
    });
}

main()
    .catch((e) => {
        console.log(e);
        process.exit(1);
    })
    .finally(() => prisma.$disconnect());
