const express = require("express");
const router = express.Router();
const { createExpense, getExpenses, deleteExpense, getAnalytics } = require("../controllers/expense");
const { protect, authorize } = require("../middlewares/auth");

router.use(protect, authorize("admin"));

router.post("/", createExpense);
router.get("/", getExpenses);
router.delete("/:id", deleteExpense);
router.get("/analytics", getAnalytics);

module.exports = router;
