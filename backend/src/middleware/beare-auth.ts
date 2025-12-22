// 'hono/bearer-auth' は使わない

import { createMiddleware } from "hono/factory";
import { HTTPException } from "hono/http-exception";
import { User } from "../models/user.js";
import { jwtVerify } from "jose";
import { JWT_SECRET } from "../utils/get-jwt-secret.js";

export const protect = createMiddleware(async (c, next) => {
  try {
    const authHeader = c.req.header("authorization");
    console.log({ authHeader });

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      throw new HTTPException(401, {
        message: "Not authorized, no token",
      });
    }

    const token = authHeader.split(" ")[1];
    const { payload } = await jwtVerify(token, JWT_SECRET);
    console.log({ payload });

    const user = await User.findById(payload.userId).select("_id name email");

    if (!user) {
      throw new HTTPException(401, {
        message: "User not found",
      });
    }

    c.req.user = user;
  } catch (error) {
    console.error(error);
    throw new HTTPException(401, {
      message: "Not authorized, token failed",
    });
  }
  await next();
});
