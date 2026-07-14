import type { RequestHandler } from "express";
import { env } from "../config/env.js";
import { verifyAuthToken } from "../services/authService.js";
import { HttpError } from "../utils/httpError.js";

export const requireAuth: RequestHandler = (request, _response, next) => {
  const token = request.cookies?.[env.authCookieName];

  if (!token) {
    next(new HttpError("Authentication required.", 401));
    return;
  }

  try {
    const payload = verifyAuthToken(token);
    request.auth = { userId: payload.sub };
    next();
  } catch (error) {
    next(error);
  }
};
