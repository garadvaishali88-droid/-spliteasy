
const dns = require("dns");
dns.setServers(["8.8.8.8"]);

const express = require("express");
const mongoose = require("mongoose");
const Person = require("./models/Person");
const Expense = require("./models/Expense");
const authRoutes = require("./routes/auth");
const groupRoutes = require("./routes/groups");
const cors = require("cors");
require("dotenv").config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/groups", groupRoutes);
// Test Route
app.get("/", (req, res) => {
  res.send("SplitEasy Backend is Running!");
});
// GET all people
app.get("/api/people", async (req, res) => {
  try {
    const people = await Person.find();
    res.json(people);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST new person
app.post("/api/people", async (req, res) => {
  try {
    const { name } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ message: "Name is required" });
    }

    const existingPerson = await Person.findOne({
      name: name.trim()
    });

    if (existingPerson) {
      return res.status(400).json({ message: "Person already exists" });
    }

    const person = new Person({ name: name.trim() });
    await person.save();

    res.status(201).json(person);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});
// DELETE a person and their expenses
app.delete("/api/people/:id", async (req, res) => {
  try {
    const person = await Person.findByIdAndDelete(req.params.id);

    if (!person) {
      return res.status(404).json({ message: "Person not found" });
    }

    await Expense.deleteMany({ paidBy: person.name });

    res.json({ message: "Person and related expenses deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});
// GET all expenses (newest first)
app.get("/api/expenses", async (req, res) => {
  try {
    const expenses = await Expense.find().sort({ date: -1 });
    res.json(expenses);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST new expense
app.post("/api/expenses", async (req, res) => {
  try {
    const { description, amount, paidBy } = req.body;

    if (!description || !description.trim()) {
      return res.status(400).json({ message: "Description is required" });
    }

    if (amount === undefined || amount === null || amount === "" || !Number.isFinite(Number(amount)) || Number(amount) <= 0) {
      return res.status(400).json({ message: "Amount must be greater than 0" });
    }

    const person = await Person.findOne({ name: paidBy });

    if (!person) {
      return res.status(400).json({ message: "Person not found" });
    }

    const expense = new Expense({
      description: description.trim(),
      amount: Number(amount),
      paidBy,
    });

    await expense.save();
    res.status(201).json(expense);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// UPDATE an expense
app.put("/api/expenses/:id", async (req, res) => {
  try {
    const { description, amount, paidBy } = req.body;

    if (!description || !description.trim()) {
      return res.status(400).json({ message: "Description is required" });
    }

    if (amount === undefined || amount === null || amount === "" || !Number.isFinite(Number(amount)) || Number(amount) <= 0) {
      return res.status(400).json({ message: "Amount must be greater than 0" });
    }

    const person = await Person.findOne({ name: paidBy });

    if (!person) {
      return res.status(400).json({ message: "Person not found" });
    }

    const expense = await Expense.findByIdAndUpdate(
      req.params.id,
      {
        description: description.trim(),
        amount: Number(amount),
        paidBy
      },
      { new: true, runValidators: true }
    );

    if (!expense) {
      return res.status(404).json({ message: "Expense not found" });
    }

    res.json(expense);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// DELETE an expense
app.delete("/api/expenses/:id", async (req, res) => {
  try {
    const expense = await Expense.findByIdAndDelete(req.params.id);

    if (!expense) {
      return res.status(404).json({ message: "Expense not found" });
    }

    res.json({ message: "Expense deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});
// MongoDB Connection
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB Connected Successfully!");

    app.listen(process.env.PORT || 5000, () => {
      console.log("Server running on port 5000");
    });
  })
  .catch((error) => {
    console.error("MongoDB Connection Error:", error.message);
  });
