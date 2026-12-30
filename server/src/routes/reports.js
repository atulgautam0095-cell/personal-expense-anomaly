import { Router } from "express";
import { auth } from "../middleware/auth.js";
import Expense from "../models/Expense.js";
import Income from "../models/Income.js";
import PDFDocument from "pdfkit";
import { Parser } from "json2csv";
const r = Router();
r.use(auth);
r.get("/csv", async (req, res) => {
  const rows = await Expense.find({ user: req.user._id }).lean();
  const csv = new Parser({
    fields: [
      "date",
      "category",
      "amount",
      "description",
      "paymentMethod",
      "isAnomaly",
    ],
  }).parse(rows);
  res.setHeader("content-type", "text/csv");
  res.setHeader("content-disposition", "attachment; filename=expenses.csv");
  res.send(csv);
});
r.get("/pdf", async (req, res) => {
  const [e, i] = await Promise.all([
    Expense.find({ user: req.user._id }).sort({ date: -1 }).limit(200),
    Income.find({ user: req.user._id }).sort({ date: -1 }).limit(200),
  ]);
  res.setHeader("content-type", "application/pdf");
  res.setHeader(
    "content-disposition",
    "attachment; filename=financial-report.pdf",
  );
  const d = new PDFDocument({ margin: 50 });
  d.pipe(res);
  d.fontSize(20).text("Personal Finance Report");
  d.moveDown().fontSize(11).text(`User: ${req.user.name}`);
  const totalE = e.reduce((a, x) => a + x.amount, 0),
    totalI = i.reduce((a, x) => a + x.amount, 0);
  d.moveDown()
    .fontSize(13)
    .text(`Total income: ₹${totalI.toFixed(2)}`);
  d.text(`Total expenses: ₹${totalE.toFixed(2)}`);
  d.text(`Balance: ₹${(totalI - totalE).toFixed(2)}`);
  d.moveDown().fontSize(14).text("Recent expenses");
  e.slice(0, 30).forEach((x) =>
    d
      .fontSize(9)
      .text(
        `${new Date(x.date).toLocaleDateString()} | ${x.category} | ₹${x.amount.toFixed(2)} | ${x.description || ""}${x.isAnomaly ? " | ANOMALY" : ""}`,
      ),
  );
  d.end();
});
export default r;
