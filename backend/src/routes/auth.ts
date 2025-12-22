import { Hono } from "hono";
import { User } from "../models/user.js";
import { HTTPException } from "hono/http-exception";
import { generateToken } from "../utils/generate-token.js";
import { deleteCookie, setCookie } from "hono/cookie";

const app = new Hono();

// @route         POST
// @description   Register new user
// @access        Public
app.post("/register", async (c) => {
  const { name, email, password } = await c.req.parseBody<{
    name?: string;
    email?: string;
    password?: string;
  }>();

  if (!name || !email || !password) {
    throw new HTTPException(400, {
      message: "All fields are required",
    });
  }

  const existingUser = await User.findOne({ email });

  if (existingUser) {
    throw new HTTPException(400, {
      message: "User already exists",
    });
  }

  const user = await User.create({ name, email, password });

  // Create tokens
  const payload = { userId: user._id.toString() };
  const accessToken = await generateToken(payload, "1m");
  const refreshToken = await generateToken(payload, "30d");

  setCookie(c, "refreshToken", refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "None", // クロスドメインでない場合は、Lax。CSRF対策が必要
    maxAge: 30 * 24 * 60 * 60, // 30 days in seconds
  });

  return c.json(
    {
      accessToken,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    },
    201
  );
});

// @route         POST
// @description   Logout user
// @access        Public
app.post("/login", async (c) => {
  const { email, password } = await c.req.parseBody<{
    email?: string;
    password?: string;
  }>();

  if (!email || !password) {
    throw new HTTPException(400, {
      message: "Email and password are required",
    });
  }

  const user = await User.findOne({ email });

  if (!user) {
    throw new HTTPException(401, {
      message: "Invalid Credentials",
    });
  }

  const isMatch = await user.matchPassword(password);

  if (!isMatch) {
    throw new HTTPException(401, {
      message: "Invalid Credentials",
    });
  }

  // Create tokens
  const payload = { userId: user._id.toString() };
  const accessToken = await generateToken(payload, "1m");
  const refreshToken = await generateToken(payload, "30d");

  setCookie(c, "refreshToken", refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "None", // クロスドメインでない場合は、Lax。CSRF対策が必要
    maxAge: 30 * 24 * 60 * 60, // 30 days in seconds
  });

  return c.json(
    {
      accessToken,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    },
    201
  );
});

// @route         POST
// @description   Logout user
// @access        Public
app.post("/logout", async (c) => {
  deleteCookie(c, "refreshToken", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "None", // クロスドメインでない場合は、Lax。CSRF対策が必要
  });

  return c.text("Logged out successfully");
});

export default app;
