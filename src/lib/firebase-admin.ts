import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const FIREBASE_PUBLIC_CERTS_URL =
  'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';

interface CertCache {
  certs: Record<string, string>;
  expiresAt: number;
}

export interface DecodedFirebaseIdToken {
  uid: string;
  email?: string;
  name?: string;
  [key: string]: unknown;
}

let certCache: CertCache | null = null;
let inFlightCertFetch: Promise<Record<string, string>> | null = null;

function getFirebaseProjectId(): string {
  if (process.env.FIREBASE_PROJECT_ID?.trim()) {
    return process.env.FIREBASE_PROJECT_ID.trim();
  }
  try {
    const cfgPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
    if (fs.existsSync(cfgPath)) {
      const parsed = JSON.parse(fs.readFileSync(cfgPath, 'utf8')) as { projectId?: string };
      if (parsed.projectId) return parsed.projectId;
    }
  } catch {
    // fallback below
  }
  return 'reflecting-portfolio-0ggh3';
}

function parseMaxAgeSeconds(cacheControl: string | null): number {
  if (!cacheControl) return 3600;
  const match = /max-age=(\d+)/i.exec(cacheControl);
  if (!match) return 3600;
  const parsed = Number(match[1]);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 3600;
}

async function fetchPublicCerts(forceRefresh = false): Promise<Record<string, string>> {
  const nowMs = Date.now();
  if (!forceRefresh && certCache && certCache.expiresAt > nowMs) {
    return certCache.certs;
  }

  if (!inFlightCertFetch) {
    inFlightCertFetch = (async () => {
      const res = await fetch(FIREBASE_PUBLIC_CERTS_URL);
      if (!res.ok) {
        throw new Error(`Failed to fetch Firebase public certificates (${res.status}).`);
      }
      const certs = (await res.json()) as Record<string, string>;
      const maxAgeSeconds = parseMaxAgeSeconds(res.headers.get('cache-control'));
      certCache = {
        certs,
        expiresAt: Date.now() + maxAgeSeconds * 1000,
      };
      return certs;
    })().finally(() => {
      inFlightCertFetch = null;
    });
  }

  return inFlightCertFetch;
}

async function getCertificateForKid(kid: string): Promise<string> {
  const certs = await fetchPublicCerts(false);
  if (certs[kid]) {
    return certs[kid];
  }
  const refreshed = await fetchPublicCerts(true);
  if (!refreshed[kid]) {
    throw new Error('Firebase public key for token kid not found.');
  }
  return refreshed[kid];
}

/**
 * Verifies a Firebase Authentication ID token (RS256 JWT) using Google's
 * published X.509 certificates and Node built-in crypto, avoiding jwks-rsa/jose
 * CommonJS/ESM incompatibilities in serverless runtimes.
 */
export async function verifyFirebaseIdToken(
  idToken: string
): Promise<DecodedFirebaseIdToken> {
  if (!idToken || typeof idToken !== 'string') {
    throw new Error('Invalid Firebase ID token.');
  }

  const parts = idToken.split('.');
  if (parts.length !== 3) {
    throw new Error('Malformed Firebase ID token.');
  }

  const [encodedHeader, encodedPayload, encodedSignature] = parts;
  let header: { alg?: unknown; kid?: unknown };
  let payload: Record<string, unknown>;

  try {
    header = JSON.parse(Buffer.from(encodedHeader, 'base64url').toString('utf8'));
    payload = JSON.parse(Buffer.from(encodedPayload, 'base64url').toString('utf8'));
  } catch {
    throw new Error('Unable to decode Firebase ID token.');
  }

  if (header.alg !== 'RS256' || typeof header.kid !== 'string' || !header.kid) {
    throw new Error('Invalid Firebase ID token algorithm or key ID.');
  }

  const projectId = getFirebaseProjectId();
  const now = Math.floor(Date.now() / 1000);
  const skewSeconds = 60;

  if (typeof payload.exp !== 'number' || payload.exp <= now - skewSeconds) {
    throw new Error('Firebase ID token has expired.');
  }
  if (typeof payload.iat !== 'number' || payload.iat > now + skewSeconds) {
    throw new Error('Firebase ID token issued-at time is invalid.');
  }
  if (
    payload.auth_time !== undefined &&
    (typeof payload.auth_time !== 'number' || payload.auth_time > now + skewSeconds)
  ) {
    throw new Error('Firebase ID token auth_time is invalid.');
  }
  if (payload.aud !== projectId) {
    throw new Error('Firebase ID token audience mismatch.');
  }
  if (payload.iss !== `https://securetoken.google.com/${projectId}`) {
    throw new Error('Firebase ID token issuer mismatch.');
  }
  if (typeof payload.sub !== 'string' || !payload.sub || payload.sub.length > 128) {
    throw new Error('Firebase ID token subject is invalid.');
  }

  const cert = await getCertificateForKid(header.kid);
  const verifier = crypto.createVerify('RSA-SHA256');
  verifier.update(`${encodedHeader}.${encodedPayload}`);
  verifier.end();

  const signature = Buffer.from(encodedSignature, 'base64url');
  if (!verifier.verify(cert, signature)) {
    throw new Error('Firebase ID token signature verification failed.');
  }

  return {
    ...payload,
    uid: payload.sub,
    email: typeof payload.email === 'string' ? payload.email : undefined,
    name: typeof payload.name === 'string' ? payload.name : undefined,
  };
}

export const adminAuth = {
  verifyIdToken: verifyFirebaseIdToken,
};
