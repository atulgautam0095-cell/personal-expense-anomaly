import { Router } from "express";
import User from "../models/User.js";
import Expense from "../models/Expense.js";
import { auth, admin } from "../middleware/auth.js";
const r = Router();
r.use(auth, admin);
r.get("/stats", async (req, res) => {
  const [users, expenses, anomalies] = await Promise.all([
    User.countDocuments(),
    Expense.countDocuments(),
    Expense.countDocuments({ isAnomaly: true }),
  ]);
  res.json({ users, expenses, anomalies });
});
r.get("/users", async (req, res) =>
  res.json(await User.find().select("-password").sort({ createdAt: -1 })),
);
r.patch("/users/:id/role", async (req, res) =>
  res.json(
    await User.findByIdAndUpdate(
      req.params.id,
      { role: req.body.role },
      { new: true },
    ).select("-password"),
  ),
);
export default r;
