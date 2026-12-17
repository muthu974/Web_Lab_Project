import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const SALT_ROUNDS = 10;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function signToken(userId) {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    const err = new Error("JWT_SECRET is not configured");
    err.statusCode = 500;
    throw err;
  }
  return jwt.sign({ id: userId.toString() }, secret, { expiresIn: "7d" });
}

export async function register(req, res, next) {
  try {
    const { username, email, password } = req.body || {};

    if (typeof username !== "string" || username.trim().length < 2 || username.trim().length > 30) {
      return res.status(400).json({
        ok: false,
        error: "Username must be between 2 and 30 characters",
      });
    }

    if (typeof email !== "string" || !EMAIL_REGEX.test(email.trim())) {
      return res.status(400).json({
        ok: false,
        error: "A valid email address is required",
      });
    }

    if (typeof password !== "string" || password.length < 6) {
      return res.status(400).json({
        ok: false,
        error: "Password must be at least 6 characters",
      });
    }

    const normalizedUsername = username.trim();
    const normalizedEmail = email.toLowerCase().trim();

    const existingUser = await User.findOne({
      $or: [{ email: normalizedEmail }, { username: normalizedUsername }],
    });

    if (existingUser) {
      const conflictField =
        existingUser.email === normalizedEmail ? "email" : "username";
      return res.status(409).json({
        ok: false,
        error: `An account with this ${conflictField} already exists`,
      });
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    const user = await User.create({
      username: normalizedUsername,
      email: normalizedEmail,
      passwordHash,
    });

    const token = signToken(user._id);
    return res.status(201).json({
      ok: true,
      token,
      user: user.toSafeJSON(),
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        ok: false,
        error: "An account with this email or username already exists",
      });
    }
    if (error.name === "ValidationError") {
      return res.status(400).json({
        ok: false,
        error: error.message,
      });
    }
    return next(error);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body || {};

    if (typeof email !== "string" || !email.trim() || typeof password !== "string" || !password) {
      return res.status(400).json({
        ok: false,
        error: "Email and password are required",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail }).select("+passwordHash");

    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({
        ok: false,
        error: "Invalid email or password",
      });
    }

    const token = signToken(user._id);
    return res.status(200).json({
      ok: true,
      token,
      user: user.toSafeJSON(),
    });
  } catch (error) {
    return next(error);
  }
}

export function getMe(req, res) {
  return res.status(200).json({
    ok: true,
    user: typeof req.user?.toSafeJSON === "function" ? req.user.toSafeJSON() : req.user,
  });
}
