import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const organization = await prisma.organization.upsert({
    where: { id: "demo-organization" },
    update: {},
    create: {
      id: "demo-organization",
      name: "Bay Orchard Contractors",
    },
  });

  const user = await prisma.user.upsert({
    where: { email: "demo@orchardos.nz" },
    update: {
      name: "Demo User",
    },
    create: {
      email: "demo@orchardos.nz",
      name: "Demo User",
    },
  });

  await prisma.membership.upsert({
    where: {
      userId_organizationId: {
        userId: user.id,
        organizationId: organization.id,
      },
    },
    update: {
      role: "OWNER",
    },
    create: {
      userId: user.id,
      organizationId: organization.id,
      role: "OWNER",
    },
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
