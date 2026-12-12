/** Customer IPs, closest to the customer first (the gateway wants them in X-FORWARDED-FOR). */
export function clientIps(headers: Pick<Headers, "get">): string[] {
  const forwarded = (headers.get("x-forwarded-for") ?? "").split(",").map((ip) => ip.trim()).filter(Boolean);
  const real = headers.get("x-real-ip")?.trim();
  return [...new Set([...forwarded, ...(real ? [real] : [])])];
}
