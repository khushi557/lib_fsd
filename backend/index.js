const dns = require("dns").promises;
dns.setServers(["8.8.8.8", "1.1.1.1"]);

const express = require("express");
const mongoose = require("mongoose");
require("dotenv").config();

const app = express();
app.use(express.json());

/* =========================
   MongoDB Connection
========================= */

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected Successfully"))
  .catch((err) => console.error("MongoDB Connection Error:", err));

/* =========================
   Book Schema
========================= */

const bookSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },

    author: {
      type: String,
      required: true,
    },

    isbn: {
      type: String,
      required: true,
      unique: true,
    },

    genre: {
      type: String,
      required: true,
    },

    publisher: {
      type: String,
      required: true,
    },

    publicationYear: {
      type: Number,
    },

    totalCopies: {
      type: Number,
      required: true,
      min: 1,
    },

    availableCopies: {
      type: Number,
      required: true,
      min: 0,
    },

    shelfLocation: {
      type: String,
    },

    bookType: {
      type: String,
      enum: ["Reference", "Circulating"],
      default: "Circulating",
    },

    status: {
      type: String,
      enum: ["Available", "Checked Out"],
      default: "Available",
    },
  },
  { timestamps: true }
);

const Book = mongoose.model("Book", bookSchema);

/* =========================
   Default Route
========================= */

app.get("/", (req, res) => {
  res.send("Library Management System API Running");
});

/* =========================
   POST - Add New Book
========================= */

app.post("/books", async (req, res) => {
  try {
    const book = new Book(req.body);
    await book.save();

    res.status(201).json({
      message: "Book added successfully",
      data: book,
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

/* =========================
   GET - All Books
========================= */

app.get("/books", async (req, res) => {
  try {
    const books = await Book.find();
    res.status(200).json(books);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* =========================
   GET - Book by ID
========================= */

app.get("/books/:id", async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);

    if (!book) {
      return res.status(404).json({ error: "Book not found" });
    }

    res.status(200).json(book);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* =========================
   PUT - Update Book
========================= */

app.put("/books/:id", async (req, res) => {
  try {
    const book = await Book.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!book) {
      return res.status(404).json({ error: "Book not found" });
    }

    res.status(200).json({
      message: "Book updated successfully",
      data: book,
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

/* =========================
   DELETE - Book
========================= */

app.delete("/books/:id", async (req, res) => {
  try {
    const book = await Book.findByIdAndDelete(req.params.id);

    if (!book) {
      return res.status(404).json({ error: "Book not found" });
    }

    res.status(200).json({
      message: "Book deleted successfully",
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* =========================
   SEARCH - By Title / Author
========================= */

app.get("/books/search", async (req, res) => {
  try {
    const { title, author } = req.query;

    const query = {};

    if (title) {
      query.title = { $regex: title, $options: "i" };
    }

    if (author) {
      query.author = { $regex: author, $options: "i" };
    }

    const books = await Book.find(query);

    res.status(200).json(books);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* =========================
   Global Error Middleware
========================= */

app.use((err, req, res, next) => {
  res.status(500).json({
    error: err.message,
  });
});

/* =========================
   Server Start
========================= */

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});