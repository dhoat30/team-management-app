import { notFound } from "next/navigation";

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export async function getCurrentMembership() {
  const session = await auth();

  const userWhere = session?.user?.email
    ? { email: session.user.email }
    : { email: "demo@orchardos.nz" };

  const membership = await db.membership.findFirst({
    where: {
      user: {
        ...userWhere,
      },
    },
    include: {
      organization: true,
      user: true,
    },
    orderBy: {
      organization: {
        createdAt: "asc",
      },
    },
  });

  if (!membership) {
    notFound();
  }

  return membership;
}

export async function requireOrganizationMembership(organizationId) {
  const membership = await getCurrentMembership();

  if (membership.organizationId !== organizationId) {
    notFound();
  }

  return membership;
}
