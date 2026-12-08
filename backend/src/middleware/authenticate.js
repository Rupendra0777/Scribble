import jwt from "jsonwebtoken";
import User from "../models/User.js";

export async function authenticate(req, res, next) {
    if (!process.env.JWT_SECRET) {
        return res.status(503).json({ message: "Authentication is not configured on the server" });
    }

    const token = req.cookies?.token;
    if (!token) {
        return res.status(401).json({ message: "Please sign in" });
    }

    try {
        const { userId } = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(userId);
        if (!user) {
            return res.status(401).json({ message: "Please sign in" });
        }

        req.user = user;
        next();
    } catch (error) {
        if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError") {
            return res.status(401).json({ message: "Please sign in again" });
        }
        next(error);
    }
}