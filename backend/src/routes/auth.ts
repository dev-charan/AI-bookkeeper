import { Router, Request, Response } from "express";
import bcrypt from "bcryptjs";
import { prisma } from "../lib/db";
import { signToken } from "../lib/jwt";
import { requireAuth } from "../middleware/auth";
import { AuthRequest } from "../lib/types";

const router = Router();

// Register
router.post("/register", async (req: Request, res: Response) => {
  const { email, password, businessName } = req.body;

  if (!email || !password || !businessName) {
    return res.status(400).json({ error: "All fields are required" });
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return res.status(409).json({ error: "Email already registered" });
  }

  const hashed = await bcrypt.hash(password, 10);

  const user = await prisma.user.create({
    data: { email, password: hashed, businessName },
    select: { id: true, email: true, businessName: true },
  });

  const token = signToken({ id: user.id, email: user.email });

  return res.status(201).json({ data: { user, token } });
});

// Login
router.post("/login", async (req: Request, res: Response) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  const token = signToken({ id: user.id, email: user.email });

  return res.status(200).json({
    data: {
      user: { id: user.id, email: user.email, businessName: user.businessName },
      token,
    },
  });
});

// Me — protected route
router.get("/me", requireAuth, (req: AuthRequest, res: Response) => {
  return res.json({ data: { user: req.user } });
});

export default router;
