
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    const row = await prisma.dataRow.findFirst({
        select: { data: true },
        orderBy: { createdAt: 'desc' }
    });
    console.log('Last DataRow:', row?.data);
}

main()
    .catch(e => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
