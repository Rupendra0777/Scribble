import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const cookieOptions = {
    httpOnly: true,
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 7 * 24 * 60 * 60 * 1000,
};

function sendAuthCookie(res, userId) {
    const token = jwt.sign({ userId }, process.env.JWT_SECRET, {
        expiresIn: "7d",
    });
    res.cookie("token", token, cookieOptions);
}

function publicUser(user) {
    return { id: user._id, email: user.email, role: user.role };
}

function requireJwtSecret(res) {
    if (!process.env.JWT_SECRET) {
        res.status(503).json({ message: "Authentication is not configured on the server" });
        return false;
    }
    return true;
}

export async function register(req, res, next) {
    if (!requireJwtSecret(res)) return;

    try {
        const email = req.body.email?.trim().toLowerCase();
        const password = req.body.password;

        if (!email || typeof password !== "string") {
            return res.status(400).json({ message: "Email and password are required" });
        }
        if (password.length < 8) {
            return res.status(400).json({ message: "Password must be at least 8 characters" });
        }

        const passwordHash = await bcrypt.hash(password, 12);
        const user = await User.create({ email, passwordHash });
        sendAuthCookie(res, user._id.toString());
        res.status(201).json({ user: publicUser(user) });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({ message: "An account with that email already exists" });
        }
        next(error);
    }
}

export async function login(req, res, next) {
    if (!requireJwtSecret(res)) return;

    try {
        const email = req.body.email?.trim().toLowerCase();
        const password = req.body.password;
        if (!email || typeof password !== "string") {
            return res.status(400).json({ message: "Email and password are required" });
        }

        const user = await User.findOne({ email }).select("+passwordHash");
        if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
            return res.status(401).json({ message: "Email or password is incorrect" });
        }

        sendAuthCookie(res, user._id.toString());
        res.status(200).json({ user: publicUser(user) });
    } catch (error) {
        next(error);
    }
}

export function logout(req, res) {
    res.clearCookie("token", {
        httpOnly: true,
        sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
        secure: process.env.NODE_ENV === "production",
    });
    res.status(200).json({ message: "Signed out" });
}

export function getCurrentUser(req, res) {
    res.status(200).json({ user: publicUser(req.user) });
}