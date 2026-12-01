export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  try {
    const { bootstrapAdmins } = await import("./lib/bootstrap-admins");
    await bootstrapAdmins();
  } catch (error) {
    console.error("[bootstrap] comptes admin", error);
  }
}
