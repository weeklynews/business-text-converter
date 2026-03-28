import { SignJWT, jwtVerify } from "jose";

const JWT_ALG = "HS256";
const JWT_EXPIRATION = "7d";

function getSecret(): Uint8Array {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error("AUTH_SECRET is missing or too short");
  }
  return new TextEncoder().encode(secret);
}

export async function signSessionToken(): Promise<string> {
  const secret = getSecret();
  return new SignJWT({ sub: "app" })
    .setProtectedHeader({ alg: JWT_ALG })
    .setIssuedAt()
    .setExpirationTime(JWT_EXPIRATION)
    .sign(secret);
}

export async function verifySessionToken(token: string): Promise<boolean> {
  try {
    const secret = getSecret();
    await jwtVerify(token, secret, { algorithms: [JWT_ALG] });
    return true;
  } catch {
    return false;
  }
}
