import { URL } from 'url';

const BLOCKED_HOSTNAMES = new Set([
  'localhost',
  '127.0.0.1',
  '0.0.0.0',
  '::1',
  'metadata.google.internal',
  '169.254.169.254',
]);

export function isSafePublicUrl(urlString: string): { safe: boolean; reason?: string; url?: URL } {
  try {
    const parsed = new URL(urlString);

    // Only allow http or https protocols
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return { safe: false, reason: 'Only HTTP and HTTPS protocols are allowed.' };
    }

    const hostname = parsed.hostname.toLowerCase();

    if (BLOCKED_HOSTNAMES.has(hostname)) {
      return { safe: false, reason: 'Target host is restricted (loopback or cloud metadata).' };
    }

    // Check RFC 1918 private IPv4 ranges:
    // 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16
    const ipMatch = hostname.match(/^(\d+)\.(\d+)\.(\d+)\.(\d+)$/);
    if (ipMatch) {
      const b1 = parseInt(ipMatch[1], 10);
      const b2 = parseInt(ipMatch[2], 10);

      if (b1 === 10) return { safe: false, reason: 'Private IP 10.x.x.x is restricted.' };
      if (b1 === 127) return { safe: false, reason: 'Loopback IP is restricted.' };
      if (b1 === 192 && b2 === 168) return { safe: false, reason: 'Private IP 192.168.x.x is restricted.' };
      if (b1 === 172 && b2 >= 16 && b2 <= 31) return { safe: false, reason: 'Private IP 172.16-31.x.x is restricted.' };
      if (b1 === 169 && b2 === 254) return { safe: false, reason: 'Link-local IP is restricted.' };
    }

    return { safe: true, url: parsed };
  } catch (error) {
    return { safe: false, reason: 'Invalid URL format.' };
  }
}
