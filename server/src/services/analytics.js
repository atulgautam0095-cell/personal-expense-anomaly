import Expense from "../models/Expense.js";
import Income from "../models/Income.js";
export async function summary(userId) {
  const [expenses, income] = await Promise.all([
    Expense.find({ user: userId }).sort({ date: -1 }).limit(500),
    Income.find({ user: userId }).sort({ date: -1 }).limit(500),
  ]);
  const totalE = expenses.reduce((a, x) => a + x.amount, 0),
    totalI = income.reduce((a, x) => a + x.amount, 0);
  const byCategory = {};
  expenses.forEach((x) => {
    byCategory[x.category] = (byCategory[x.category] || 0) + x.amount;
  });
  const months = {};
  expenses.forEach((x) => {
    const d = new Date(x.date);
    const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    months[k] = (months[k] || 0) + x.amount;
  });
  const anomalies = expenses.filter((x) => x.isAnomaly);
  const recurring = expenses.filter(
    (e, i, a) =>
      a.filter(
        (x) =>
          x.description &&
          e.description &&
          x.description.toLowerCase() === e.description.toLowerCase(),
      ).length >= 3,
  );
  const health = Math.max(
    0,
    Math.min(
      100,
      Math.round(
        100 -
          (totalI ? Math.min(70, (totalE / totalI) * 70) : 70) -
          (anomalies.length ? Math.min(15, anomalies.length * 3) : 0) +
          (totalI > totalE ? 15 : 0),
      ),
    ),
  );
  return {
    totalExpenses: totalE,
    totalIncome: totalI,
    balance: totalI - totalE,
    byCategory,
    months,
    anomalies: anomalies.slice(0, 10),
    recurringCount: recurring.length,
    health,
    recent: expenses.slice(0, 8),
  };
}
