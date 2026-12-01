import { eq } from "drizzle-orm";
import { auth } from "./auth";
import { ADMIN_EMAILS } from "./constants";
import { db, ensureAuthTables } from "./db";
import { user } from "./db/schema";

const names: Record<(typeof ADMIN_EMAILS)[number], string> = {
  "michel.gosteli@vertical-conseil.ch": "Michel Gosteli",
  "jerome.schroeter@vertical-conseil.ch": "Jérôme Schroeter",
};

export async function bootstrapAdmins() {
  await ensureAuthTables();
  const password =
    process.env.ADMIN_BOOTSTRAP_PASSWORD?.trim() || "admin1234";
  for (const email of ADMIN_EMAILS) {
    const existing = await db.select().from(user).where(eq(user.email, email));
    if (existing[0]) continue;
    await auth.api.signUpEmail({
      body: {
        name: names[email],
        email,
        password,
        organizationName: "Vertical Conseil Sàrl",
        accountKind: "gerance",
      },
    });
    await db
      .update(user)
      .set({
        role: "admin",
        status: "approved",
        emailVerified: true,
        plan: "pro",
        planRequested: false,
        updatedAt: new Date(),
      })
      .where(eq(user.email, email));
  }
}
