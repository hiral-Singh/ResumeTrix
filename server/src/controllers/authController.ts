import type { RequestHandler, Response } from "express";
import { env } from "../config/env.js";
import {
  getCurrentUser,
  loginUser,
  registerUser,
} from "../services/authService.js";
import { HttpError } from "../utils/httpError.js";
import { loginSchema, registerSchema } from "../validators/authValidators.js";

const AUTH_COOKIE_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

function setAuthCookie(response: Response, token: string) {
  response.cookie(env.authCookieName, token, {
    httpOnly: true,
    secure: env.nodeEnv === "production",
    sameSite: "lax",
    maxAge: AUTH_COOKIE_MAX_AGE_MS,
    path: "/",
  });
}

function clearAuthCookie(response: Response) {
  response.clearCookie(env.authCookieName, {
    httpOnly: true,
    secure: env.nodeEnv === "production",
    sameSite: "lax",
    path: "/",
  });
}

export const register: RequestHandler = async (request, response, next) => {
  try {
    const input = registerSchema.parse(request.body);
    const result = await registerUser(input);

    setAuthCookie(response, result.token);
    response.status(201).json({ user: result.user });
  } catch (error) {
    next(error);
  }
};

export const login: RequestHandler = async (request, response, next) => {
  try {
    const input = loginSchema.parse(request.body);
    const result = await loginUser(input);

    setAuthCookie(response, result.token);
    response.status(200).json({ user: result.user });
  } catch (error) {
    next(error);
  }
};

export const logout: RequestHandler = (_request, response) => {
  clearAuthCookie(response);
  response.status(200).json({ message: "Logged out successfully." });
};

export const me: RequestHandler = async (request, response, next) => {
  try {
    if (!request.auth?.userId) {
      throw new HttpError("Authentication required.", 401);
    }

    const user = await getCurrentUser(request.auth.userId);
    response.status(200).json({ user });
  } catch (error) {
    next(error);
  }
};
