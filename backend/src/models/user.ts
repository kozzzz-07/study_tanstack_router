import mongoose, { Document, Model } from "mongoose";
import bcrypt from "bcryptjs";

// Define the User properties
interface IUser {
  name: string;
  email: string;
  password: string;
}

// Define the User document interface, including methods
export interface UserDocument extends IUser, Document {
  matchPassword(enteredPassword: string): Promise<boolean>;
}

// Define the User model interface (for static methods, if any)
export interface UserModel extends Model<UserDocument> {}

const userSchema = new mongoose.Schema<UserDocument, UserModel>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
      minlength: 6,
    },
  },
  {
    timestamps: true,
  }
);

// パスワード保存前にハッシュ化する
userSchema.pre("save", async function (this: UserDocument) {
  if (!this.isModified("password")) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

userSchema.methods.matchPassword = async function (
  this: UserDocument,
  enteredPassword: string
) {
  return await bcrypt.compare(enteredPassword, this.password);
};

export const User = mongoose.model<UserDocument, UserModel>("User", userSchema);
