import jwt from "jsonwebtoken";
import { config } from "../config/env";
import { User } from "../types";

export const generateToken = (user: User) => {
  return jwt.sign({ id: user._id, role: user.role }, config.jwtSecret, {
    expiresIn: "1d",
  });
};

export const verifyToken = (token: string) => {
  return jwt.verify(token, config.jwtSecret) as { id: string; role: string };
};