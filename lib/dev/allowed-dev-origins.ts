import os from "node:os";

const PRIVATE_IPV4_PATTERNS = [/^10\./, /^192\.168\./, /^172\.(1[6-9]|2\d|3[0-1])\./];

function isPrivateIpv4(address: string) {
  return PRIVATE_IPV4_PATTERNS.some((pattern) => pattern.test(address));
}

function normalizeAllowedOrigin(value: string) {
  const trimmed = value.trim();

  if (!trimmed) {
    return null;
  }

  const candidate = trimmed.includes("://") ? trimmed : `http://${trimmed}`;

  try {
    return new URL(candidate).hostname;
  } catch {
    return null;
  }
}

function readOriginsFromEnv(rawValue = process.env.NEXT_ALLOWED_DEV_ORIGINS) {
  if (!rawValue) {
    return [];
  }

  return rawValue.split(",");
}

type NetworkInterfaces = ReturnType<typeof os.networkInterfaces>;

export function collectAllowedDevOrigins(
  networkInterfaces: NetworkInterfaces = os.networkInterfaces(),
  extraOrigins: readonly string[] = readOriginsFromEnv(),
) {
  const normalizedExtraOrigins = extraOrigins
    .map((value) => normalizeAllowedOrigin(value))
    .filter((item): item is string => Boolean(item));

  const privateIpv4Hosts = Object.values(networkInterfaces)
    .flatMap((entries) => entries ?? [])
    .filter((entry) => entry.family === "IPv4" && !entry.internal)
    .map((entry) => entry.address)
    .filter((address) => isPrivateIpv4(address));

  return [...new Set([...normalizedExtraOrigins, ...privateIpv4Hosts])];
}
