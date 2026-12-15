export function normalizeOrigin(origin) {
  return new URL(origin).origin;
}
