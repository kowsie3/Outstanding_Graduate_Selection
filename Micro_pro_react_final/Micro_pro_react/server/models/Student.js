import mongoose from "mongoose";

const studentSchema = new mongoose.Schema({
  registerNo: { type: String, required: true, unique: true },
  fullName: { type: String, required: true },
  department: { type: String, required: true },
  batch: { type: String, required: true },
  gender: { type: String, required: true },
  email: { type: String, required: true },
  phoneNo: { type: String, required: true },
  password: { type: String, required: true },
}, { timestamps: true });

export default mongoose.model("Student", studentSchema);
