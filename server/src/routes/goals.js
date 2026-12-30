import { Router } from "express";
import Goal from "../models/Goal.js";
import { auth } from "../middleware/auth.js";
const r = Router();
r.use(auth);
r.get("/", async (req, res) =>
  res.json(await Goal.find({ user: req.user._id }).sort({ targetDate: 1 })),
);
r.post("/", async (req, res) =>
  res.status(201).json(await Goal.create({ ...req.body, user: req.user._id })),
);
r.put("/:id", async (req, res) =>
  res.json(
    await Goal.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      req.body,
      { new: true },
    ),
  ),
);
r.delete("/:id", async (req, res) => {
  await Goal.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  res.json({ message: "Deleted" });
});
export default r;
