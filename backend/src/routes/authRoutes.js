import express from "express";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import crypto from "crypto";

const router = express.Router();

const timingSafeEqualText = (left, right) => {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);
  return (
    leftBuffer.length === rightBuffer.length &&
    crypto.timingSafeEqual(leftBuffer, rightBuffer)
  );
};

const getAdminConfig = () => {
  const username = process.env.ADMIN_USERNAME?.trim();
  const passwordHash = process.env.ADMIN_PASSWORD_HASH?.trim();
  const jwtSecret = process.env.JWT_SECRET?.trim();

  return {
    configured: Boolean(
      username &&
      passwordHash &&
      jwtSecret &&
      jwtSecret.length >= 32
    ),
    username,
    passwordHash,
    jwtSecret,
  };
};

const getAdminToken = (req) =>
  req.cookies?.admin_token ||
  (req.headers.authorization?.startsWith("Bearer ")
    ? req.headers.authorization.slice(7)
    : null);

const verifyAdmin = (req, res, next) => {
  const token = getAdminToken(req);
  if (!token) return res.status(401).json({ message: "Admin login required" });

  const { configured, jwtSecret } = getAdminConfig();
  if (!configured) {
    return res.status(503).json({ message: "Admin authentication is not configured" });
  }

  try {
    const payload = jwt.verify(
      token,
      jwtSecret,
      { issuer: "scribble", audience: "scribble-admin" }
    );
    if (payload.role !== "admin") {
      return res.status(403).json({ message: "Admin access required" });
    }
    req.admin = payload;
    next();
  } catch {
    return res.status(401).json({ message: "Invalid admin session" });
  }
};

router.post("/admin/login", async (req, res) => {
  const username = req.body.username?.trim() || "";
  const password = req.body.password;
  const { configured, username: expectedUsername, passwordHash, jwtSecret } =
    getAdminConfig();

  if (!configured) {
    return res.status(503).json({ message: "Admin authentication is not configured" });
  }

  if (username.length < 3 || typeof password !== "string" || password.length < 16) {
    return res.status(401).json({ message: "Invalid admin credentials" });
  }

  const usernameMatches = timingSafeEqualText(username, expectedUsername);
  const passwordMatches =
    typeof password === "string" &&
    (await bcrypt.compare(password, passwordHash));

  if (!usernameMatches || !passwordMatches) {
    return res.status(401).json({ message: "Invalid admin credentials" });
  }

  const token = jwt.sign(
    { role: "admin" },
    jwtSecret,
    {
      expiresIn: "12h",
      issuer: "scribble",
      audience: "scribble-admin",
    }
  );

  res.cookie("admin_token", token, {
    httpOnly: true,
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 12 * 60 * 60 * 1000,
  });

  res.json({ isAdmin: true });
});

router.get("/admin/me", verifyAdmin, (_req, res) => {
  res.json({ isAdmin: true });
});

router.post("/admin/logout", (_req, res) => {
  res.clearCookie("admin_token", {
    httpOnly: true,
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    secure: process.env.NODE_ENV === "production",
  });
  res.json({ isAdmin: false });
});

export { verifyAdmin };
export default router;
