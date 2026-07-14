import mongoose, { type HydratedDocument, Schema } from "mongoose";

export interface UserAttrs {
  name: string;
  email: string;
  passwordHash: string;
}

export interface UserDocument extends UserAttrs {
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<UserDocument>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 80,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
  },
  {
    timestamps: true,
  },
);

export type UserHydratedDocument = HydratedDocument<UserDocument>;

export const User =
  mongoose.models.User ??
  mongoose.model<UserDocument>("User", userSchema);
