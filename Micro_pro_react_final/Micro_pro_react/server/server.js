// server.js
import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import connectDB from "./config/db.js";
import studentRoutes from "./routes/studentRoutes.js";
import uploadRoute from "./routes/upload.js";
import allCertificatesRoutes from "./routes/allCertificates.js";
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Initialize database with fallback
let dbConnected = false;
connectDB().then(() => {
  dbConnected = true;
  console.log('✅ Using MongoDB database');
}).catch((err) => {
  console.log('⚠️ MongoDB connection failed, using mock in-memory database');
  console.log('To use MongoDB: Make sure MongoDB Atlas is accessible or install MongoDB locally');
  dbConnected = false;
});

// Routes
app.use("/api/students", studentRoutes);
app.use('/api/upload', uploadRoute);
app.use('/api/certificates', allCertificatesRoutes);

app.use("/uploaded_files", express.static(path.join(__dirname, "public/uploaded_files")));

// Root route
app.get("/", (req, res) => {
  res.json({ 
    message: "Student API is running...",
    database: dbConnected ? "MongoDB Connected" : "Using Mock In-Memory Database (MongoDB unavailable)"
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
