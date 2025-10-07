import { RequestHandler } from "express";
import { AuthRequest } from "../types/types";

export const adminOnly: RequestHandler = (req: AuthRequest, res, next) => {
    if (!req || req.user.role !== "admin") {
        return res.status(403).json({ message: "quyền truy cập bị từ chối. Chỉ có admin" });
    }
};