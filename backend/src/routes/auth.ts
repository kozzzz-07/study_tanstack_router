import { Hono } from "hono";
import { User } from "../models/user.js";
import { HTTPException } from "hono/http-exception";

const app = new Hono();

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

  return c.json(
    {
      user: {
        ...user,
        id: user._id,
      },
    },
    201
  );
});

export default app;
