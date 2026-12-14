export const ADMIN_EMAIL = "vladislavsobkovic@gmail.com";

export function isAdminEmail(email: string | null | undefined) {
  return typeof email === "string" && email.trim().toLowerCase() === ADMIN_EMAIL.toLowerCase();
}
