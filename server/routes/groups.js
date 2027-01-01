
const express = require("express");
const Group = require("../models/Group");
const Expense = require("../models/Expense");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// CREATE GROUP API
router.post("/", authMiddleware, async (req, res) => {
  try {
    const { name, members } = req.body;

    if (!name || !Array.isArray(members)) {
      return res.status(400).json({
        message: "Group name and members are required"
      });
    }

    if (members.length < 2 || members.length > 6) {
      return res.status(400).json({
        message: "Group must have 2 to 6 members"
      });
    }

    const group = await Group.create({
      name: name.trim(),
      owner: req.user._id,
      members
    });

    res.status(201).json({
      message: "Group created successfully",
      group
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET MY GROUPS API
router.get("/", authMiddleware, async (req, res) => {
  try {
    const groups = await Group.find({
      owner: req.user._id
    });

    res.status(200).json({ groups });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// DELETE GROUP API
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const group = await Group.findOne({
      _id: req.params.id,
      owner: req.user._id
    });

    if (!group) {
      return res.status(404).json({
        message: "Group not found"
      });
    }

    await Expense.deleteMany({
      group: group._id
    });

    await Group.findByIdAndDelete(group._id);

    res.status(200).json({
      message: "Group deleted successfully"
    });
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});

// GET GROUP EXPENSES API
router.get("/:id/expenses", authMiddleware, async (req, res) => {
  try {
    const group = await Group.findOne({
      _id: req.params.id,
      owner: req.user._id
    });

    if (!group) {
      return res.status(404).json({
        message: "Group not found"
      });
    }

    const expenses = await Expense.find({
      group: group._id
    }).sort({ date: -1 });

    res.status(200).json({ expenses });
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});

// CREATE GROUP EXPENSE API
router.post("/:id/expenses", authMiddleware, async (req, res) => {
  try {
    const { description, amount, paidBy } = req.body;

    const group = await Group.findOne({
      _id: req.params.id,
      owner: req.user._id
    });

    if (!group) {
      return res.status(404).json({
        message: "Group not found"
      });
    }

    if (
      !description ||
      !paidBy ||
      amount === undefined ||
      !Number.isFinite(Number(amount)) ||
      Number(amount) <= 0
    ) {
      return res.status(400).json({
        message: "Valid description, amount and paidBy are required"
      });
    }

    const expense = await Expense.create({
      description: description.trim(),
      amount: Number(amount),
      paidBy: paidBy.trim(),
      group: group._id
    });

    res.status(201).json({
      message: "Expense added successfully",
      expense
    });
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});

// UPDATE GROUP EXPENSE API
router.put("/:id/expenses/:expenseId", authMiddleware, async (req, res) => {
  try {
    const { description, amount, paidBy } = req.body;

    const group = await Group.findOne({
      _id: req.params.id,
      owner: req.user._id
    });

    if (!group) {
      return res.status(404).json({
        message: "Group not found"
      });
    }

    const expense = await Expense.findOne({
      _id: req.params.expenseId,
      group: group._id
    });

    if (!expense) {
      return res.status(404).json({
        message: "Expense not found"
      });
    }

    if (
      !description ||
      !paidBy ||
      amount === undefined ||
      !Number.isFinite(Number(amount)) ||
      Number(amount) <= 0
    ) {
      return res.status(400).json({
        message: "Valid description, amount and paidBy are required"
      });
    }

    expense.description = description.trim();
    expense.amount = Number(amount);
    expense.paidBy = paidBy.trim();

    await expense.save();

    res.status(200).json({
      message: "Expense updated successfully",
      expense
    });
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});

// DELETE GROUP EXPENSE API
router.delete("/:id/expenses/:expenseId", authMiddleware, async (req, res) => {
  try {
    const group = await Group.findOne({
      _id: req.params.id,
      owner: req.user._id
    });

    if (!group) {
      return res.status(404).json({
        message: "Group not found"
      });
    }

    const expense = await Expense.findOneAndDelete({
      _id: req.params.expenseId,
      group: group._id
    });

    if (!expense) {
      return res.status(404).json({
        message: "Expense not found"
      });
    }

    res.status(200).json({
      message: "Expense deleted successfully"
    });
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});

module.exports = router;
