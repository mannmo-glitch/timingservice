import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { config } from "../config.js";
import { prisma } from "./prisma.js";

type TokenPayload = {
  sub: string;
  role: "ADMIN" | "VIEWER";
  email: string;
};

export type AuthedRequest = Request & { user?: TokenPayload };

function readCookie(req: Request, name: string) {
  const cookies = (req.headers.cookie || "").split(";").map((value) => value.trim());
  const match = cookies.find((value) => value.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.slice(name.length + 1)) : undefined;
}

export function createToken(payload: TokenPayload) {
  return jwt.sign(payload, config.jwtSecret, { expiresIn: "8h" });
}

export function setAuthCookie(res: Response, token: string) {
  res.cookie("timing_admin", token, {
    httpOnly: true,
    sameSite: "lax",
    secure: config.isProduction,
    maxAge: 8 * 60 * 60 * 1000,
    path: "/"
  });
}

export function clearAuthCookie(res: Response) {
  res.clearCookie("timing_admin", {
    httpOnly: true,
    sameSite: "lax",
    secure: config.isProduction,
    path: "/"
  });
}

export async function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
  try {
    const token = readCookie(req, "timing_admin");
    if (!token) return res.status(401).json({ error: "请先登录" });
    const payload = jwt.verify(token, config.jwtSecret) as TokenPayload;
    const user = await prisma.user.findFirst({ where: { id: payload.sub, active: true, deletedAt: null } });
    if (!user) return res.status(401).json({ error: "账号已停用" });
    req.user = { ...payload, role: user.role };
    next();
  } catch {
    return res.status(401).json({ error: "登录已过期，请重新登录" });
  }
}

export function requireRole(...roles: TokenPayload["role"][]) {
  return (req: AuthedRequest, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ error: "你没有执行此操作的权限" });
    }
    next();
  };
}
