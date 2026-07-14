import bcrypt from "bcrypt";
import jwt, { type SignOptions } from "jsonwebtoken";
import { env } from "../config/env.js";
import { User, type UserDocument, type UserHydratedDocument } from "../models/User.js";
import { HttpError } from "../utils/httpError.js";
import type { LoginInput, RegisterInput } from "../validators/authValidators.js";

const SALT_ROUNDS = 12;

export interface AuthUser {
  id: string;
  name: string;
  email: string;
}

interface AuthTokenPayload {
  sub: string;
}

function toAuthUser(user: UserHydratedDocument | UserDocument & { _id: unknown }): AuthUser {
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
  };
}

function signAuthToken(userId: string) {
  const options: SignOptions = {
    expiresIn: env.jwtExpiresIn as SignOptions["expiresIn"],
  };

  return jwt.sign({ sub: userId }, env.jwtSecret, options);
}

export function verifyAuthToken(token: string) {
  try {
    const payload = jwt.verify(token, env.jwtSecret) as AuthTokenPayload;

    if (!payload.sub) {
      throw new HttpError("Invalid authentication token.", 401);
    }

    return payload;
  } catch {
    throw new HttpError("Invalid or expired authentication token.", 401);
  }
}

export async function registerUser(input: RegisterInput) {
  const email = input.email.toLowerCase();
  const existingUser = await User.findOne({ email });

  if (existingUser) {
    throw new HttpError("An account with this email already exists.", 409);
  }

  const passwordHash = await bcrypt.hash(input.password, SALT_ROUNDS);
  const user = await User.create({
    name: input.name,
    email,
    passwordHash,
  });

  return {
    user: toAuthUser(user),
    token: signAuthToken(String(user._id)),
  };
}

export async function loginUser(input: LoginInput) {
  const email = input.email.toLowerCase();
  const user = await User.findOne({ email }).select("+passwordHash");

  if (!user) {
    throw new HttpError("Invalid email or password.", 401);
  }

  const passwordMatches = await bcrypt.compare(input.password, user.passwordHash);

  if (!passwordMatches) {
    throw new HttpError("Invalid email or password.", 401);
  }

  return {
    user: toAuthUser(user),
    token: signAuthToken(String(user._id)),
  };
}

export async function getCurrentUser(userId: string) {
  const user = await User.findById(userId);

  if (!user) {
    throw new HttpError("Authenticated user no longer exists.", 401);
  }

  return toAuthUser(user);
}
