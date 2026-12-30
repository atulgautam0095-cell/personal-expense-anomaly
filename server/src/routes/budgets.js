import { Router } from "express";
import Budget from "../models/Budget.js";
import Expense from "../models/Expense.js";
import { auth } from "../middleware/auth.js";
const r = Router();
r.use(auth);
r.get("/", async (req, res) => {
  const rows = await Budget.find({ user: req.user._id }).sort({
    year: -1,
    month: -1,
  });
  const out = await Promise.all(
    rows.map(async (b) => {
      const start = new Date(b.year, b.month - 1, 1),
        end = new Date(b.year, b.month, 1);
      const q = { user: req.user._id, date: { $gte: start, $lt: end } };
      if (b.category !== "Overall") q.category = b.category;
      const spent =
        (
          await Expense.aggregate([
            { $match: q },
            { $group: { _id: null, total: { $sum: "$amount" } } },
          ])
        )[0]?.total || 0;
      return {
        ...b.toObject(),
        spent,
        percent: b.amount ? Math.round((spent / b.amount) * 100) : 0,
      };
    }),
  );
  res.json(out);
});
r.post("/", async (req, res) =>
  res
    .status(201)
    .json(await Budget.create({ ...req.body, user: req.user._id })),
);
r.put("/:id", async (req, res) =>
  res.json(
    await Budget.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      req.body,
      { new: true },
    ),
  ),
);
r.delete("/:id", async (req, res) => {
  await Budget.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  res.json({ message: "Deleted" });
});
export default r;
