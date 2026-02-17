import mongoose from "mongoose";

const certificateSchema = new mongoose.Schema({
  studentId: String,
  studentName: String,
  department: String,
  category: String,
  status: String,
  section: String,
  eventType: String,
  fileName: String,
  fileType: String,
  fileUrl: String,
  fileSize: Number,
  maxMarks: Number,
  adminMarks: Number,
  adminNotes: String,
  uploadedAt: { type: Date, default: Date.now }
},{ timestamps: true });

export default mongoose.model('Certificate', certificateSchema);
