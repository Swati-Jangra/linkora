import jwt, { type SignOptions } from "jsonwebtoken";

export interface SessionTokenPayload {
  userId: string;
  role: "user" | "admin";
}

function getSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET environment variable is not set.");
  }
  return secret;
}

export function signSessionToken(payload: SessionTokenPayload): string {
  const expiresIn = (process.env.JWT_EXPIRES_IN || "7d") as SignOptions["expiresIn"];
  return jwt.sign(payload, getSecret(), { expiresIn });
}

export function verifySessionToken(token: string): SessionTokenPayload | null {
  try {
    return jwt.verify(token, getSecret()) as SessionTokenPayload;
  } catch {
    return null;
  }
}
