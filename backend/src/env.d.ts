import "hono";
import { Types } from "mongoose";

declare module "hono" {
  interface HonoRequest {
    user?: {
      _id: Types.ObjectId;
      name: string;
      email: string;
    } | null;
  }
}
