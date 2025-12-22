// ここでは 'hono/jwt' は利用しない

import { SignJWT, type JWTPayload } from "jose";
import { JWT_SECRET } from "./get-jwt-secret.js";

export const generateToken = async (payload: JWTPayload, expiresIn = "15m") => {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(expiresIn)
    .sign(JWT_SECRET);
};
