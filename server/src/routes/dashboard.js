import { Router } from "express";
import { auth } from "../middleware/auth.js";
import { summary } from "../services/analytics.js";
import Expense from "../models/Expense.js";
import { forecast } from "../services/ml.js";
const r = Router();
r.use(auth);
r.get("/", async (req, res) => res.json(await summary(req.user._id)));
r.get("/forecast", async (req, res) => {
  const rows = await Expense.aggregate([
    { $match: { user: req.user._id } },
    {
      $group: {
        _id: { $dateToString: { format: "%Y-%m", date: "$date" } },
        total: { $sum: "$amount" },
      },
    },
    { $sort: { _id: 1 } },
  ]);
  res.json(await forecast(rows.map((x) => ({ month: x._id, total: x.total }))));
});
export default r;
