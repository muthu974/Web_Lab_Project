import jwt from "jsonwebtoken";
import User from "../models/User.js";

/**
 * Express middleware that verifies a Bearer JWT and attaches the authenticated
 * user document to req.user.
 */
export async function protect(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        ok: false,
        error: "Unauthorized: missing Bearer token",
      });
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      return res.status(401).json({
        ok: false,
        error: "Unauthorized: empty Bearer token",
      });
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      return res.status(500).json({
        ok: false,
        error: "Server configuration error: JWT_SECRET is not defined",
      });
    }

    const decoded = jwt.verify(token, secret);
    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(401).json({
        ok: false,
        error: "Unauthorized: user not found",
      });
    }

    req.user = user;
    return next();
  } catch (error) {
    if (
      error.name === "JsonWebTokenError" ||
      error.name === "TokenExpiredError" ||
      error.name === "NotBeforeError"
    ) {
      return res.status(401).json({
        ok: false,
        error: "Unauthorized: invalid or expired token",
      });
    }
    return next(error);
  }
}

export default protect;
