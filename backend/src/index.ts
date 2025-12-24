import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { cors } from "hono/cors";
import dotenv from "dotenv";
import { connectDB } from "./db-client.js";
import { Idea } from "./models/idea.js";
import { HTTPException } from "hono/http-exception";
import mongoose from "mongoose";
import auth from "./routes/auth.js";
import { protect } from "./middleware/beare-auth.js";

dotenv.config();

const app = new Hono();
app.use(
  "*",
  cors({
    origin: ["http://localhost:3000"],
    credentials: true,
  })
);
app.route("/api/auth", auth);

await connectDB();

// @route         GET
// @description   GET all ideas
// @access        Public
// @query
app.get("/api/ideas", async (c) => {
  try {
    const limit = c.req.query("_limit");
    const query = Idea.find().sort({ createdAt: -1 });

    if (limit) {
      query.limit(parseInt(limit));
    }
    const ideas = await query.exec();
    return c.json(ideas);
  } catch (e) {
    if (e instanceof Error) {
      throw new Error(`Error: ${e?.message}`);
    } else {
      throw e;
    }
  }
});

// @route         GET
// @description   GET single idea
// @access        Public
app.get("/api/ideas/:id", async (c) => {
  const id = c.req.param("id");

  // IDの形式が不正な場合 -> 404
  if (!mongoose.Types.ObjectId.isValid(id)) {
    console.log(`Invalid ID format: ${id}`);
    throw new HTTPException(404, { message: "Not Found" });
  }

  const idea = await Idea.findById(id);

  if (!idea) {
    console.log(`Document not found with ID: ${id}`);
    throw new HTTPException(404, { message: "Not Found" });
  }

  return c.json(idea);
});

// @route         POST
// @description   Create new idea
// @access        Public
app.post("/api/ideas", protect, async (c) => {
  const { title, summary, description, tags } = await c.req.json<{
    title?: string;
    summary?: string;
    description?: string;
    tags?: string;
  }>();

  //  簡易チェック
  if (!title?.trim() || !summary?.trim() || !description?.trim()) {
    throw new HTTPException(400, {
      message: "Title, summary and description are required",
    });
  }

  const newIdea = new Idea({
    title,
    summary,
    description,
    tags:
      typeof tags === "string"
        ? tags
            .split(",")
            .map((tag) => tag.trim())
            .filter(Boolean)
        : Array.isArray(tags)
        ? tags
        : [],
    user: c.req.user?._id,
  });

  const savedIdea = await newIdea.save();
  return c.json(savedIdea, 201);
});

// @route         Delete
// @description   Delete idea
// @access        Public
app.delete("/api/ideas/:id", protect, async (c) => {
  const id = c.req.param("id");

  // IDの形式が不正な場合 -> 404
  if (!mongoose.Types.ObjectId.isValid(id)) {
    console.log(`Invalid ID format: ${id}`);
    throw new HTTPException(404, { message: "Not Found" });
  }

  const idea = await Idea.findById(id);

  if (!idea) {
    throw new HTTPException(404, { message: "Idea Not Found" });
  }

  if (idea.user.toString() !== c.req.user?._id.toString()) {
    throw new HTTPException(403, {
      message: "Not authorized to delete this idea",
    });
  }

  await idea.deleteOne();

  // 成功した場合、ドキュメントを返す
  return c.text("idea deleted successfully");
});

// @route         PUT
// @description   Update idea
// @access        Public
app.put("/api/ideas/:id", protect, async (c) => {
  const id = c.req.param("id");

  // IDの形式が不正な場合 -> 404
  if (!mongoose.Types.ObjectId.isValid(id)) {
    console.log(`Invalid ID format: ${id}`);
    throw new HTTPException(404, { message: "Not Found" });
  }

  const idea = await Idea.findById(id);

  if (!idea) {
    throw new HTTPException(404, { message: "Idea Not Found" });
  }

  if (idea.user.toString() !== c.req.user?._id.toString()) {
    throw new HTTPException(403, {
      message: "Not authorized to update this idea",
    });
  }

  const { title, summary, description, tags } = await c.req.json<{
    title?: string;
    summary?: string;
    description?: string;
    tags?: string;
  }>();

  //  簡易チェック
  if (!title?.trim() || !summary?.trim() || !description?.trim()) {
    throw new HTTPException(400, {
      message: "Title, summary and description are required",
    });
  }

  idea.title = title;
  idea.summary = summary;
  idea.description = description;
  idea.tags =
    typeof tags === "string"
      ? tags
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean)
      : Array.isArray(tags)
      ? tags
      : [];

  const updateIdea = await idea.save();

  if (!updateIdea) {
    throw new HTTPException(404, { message: "Not Found" });
  }

  return c.json(updateIdea);
});

app.onError((error, c) => {
  if (error instanceof HTTPException) {
    console.error(error.cause);
    return error.getResponse();
  }
  // その他の予期せぬエラーは500エラーとして処理する
  console.error("Unhandled Error:", error);
  return c.json({ message: "Internal Server Error" }, 500);
});

serve(
  {
    fetch: app.fetch,
    port: Number(process.env.PORT) || 8000,
  },
  (info) => {
    console.log(`Server is running on http://localhost:${info.port}`);
  }
);
