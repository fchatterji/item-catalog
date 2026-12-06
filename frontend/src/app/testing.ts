/** Let pending promise callbacks (service calls inside components) run. */
export async function flushPromises(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve));
}

/** Build an unsigned JWT whose payload carries the given expiry (seconds since epoch). */
export function fakeIdToken(exp: number): string {
  const encode = (value: object) =>
    btoa(JSON.stringify(value)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return `${encode({ alg: 'none' })}.${encode({ exp })}.signature`;
}
