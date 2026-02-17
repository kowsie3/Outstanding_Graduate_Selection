import Student from "../models/Student.js";
import bcrypt from 'bcryptjs';

// POST /api/students
export const createStudent = async (req, res) => {
  try {
    const { registerNo } = req.body;

    // Prevent duplicate registration by registerNo
    if (!registerNo) {
      return res.status(400).json({ message: "registerNo is required" });
    }

    const normalizedRegisterNo = String(registerNo).trim();

    const existing = await Student.findOne({ registerNo: normalizedRegisterNo });
    if (existing) {
      return res.status(409).json({ message: "Student with this register number already exists", student: existing });
    }

    const { password, ...rest } = req.body;
    if (!password) {
      return res.status(400).json({ message: 'Password is required' });
    }

    // Hash password before saving
    const salt = await bcrypt.genSalt(10);
    const hashed = await bcrypt.hash(password, salt);

  // Ensure registerNo stored normalized
  const student = new Student({ ...rest, registerNo: normalizedRegisterNo, password: hashed });
    await student.save();

    // Do not send password back to client
    const studentObj = student.toObject();
    delete studentObj.password;

    res.status(201).json({ message: "Student registered successfully", student: studentObj });
  } catch (error) {
    console.error('Create student error:', error);
    // Handle duplicate key error just in case
    if (error.code === 11000) {
      return res.status(409).json({ message: "Student with this register number already exists" });
    }
    res.status(400).json({ message: error.message || 'Error creating student' });
  }
};

// POST /api/students/login
export const loginStudent = async (req, res) => {
  try {
    const { registerNo, password } = req.body;
    if (!registerNo || !password) {
      return res.status(400).json({ message: 'registerNo and password are required' });
    }

    const normalizedRegisterNo = String(registerNo).trim();

    const student = await Student.findOne({ registerNo: normalizedRegisterNo });
    if (!student) {
      console.log(`[LOGIN] No student found for registerNo='${normalizedRegisterNo}'`);
      return res.status(404).json({ message: 'Student not found' });
    }

    // If password is not set for this student (older records), return explicit message
    if (!student.password) {
      console.log(`[LOGIN] Student ${normalizedRegisterNo} has no password set on record.`);
      return res.status(400).json({ message: 'No password set for this student. Please register with a password.' });
    }

    const isMatch = await bcrypt.compare(password, student.password);
    if (!isMatch) {
      console.log(`[LOGIN] Password mismatch for registerNo='${normalizedRegisterNo}'`);
      return res.status(401).json({ message: 'Incorrect password' });
    }

    const studentObj = student.toObject();
    delete studentObj.password;

    // Return student object only
    res.json({ student: studentObj });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// GET /api/students/register/:registerNo
export const getStudentByRegisterNo = async (req, res) => {
  try {
    const registerNo = String(req.params.registerNo || '').trim();
    if (!registerNo) return res.status(400).json({ message: 'registerNo is required' });

    const student = await Student.findOne({ registerNo });
    if (!student) return res.status(404).json({ message: 'Student not found' });

    const obj = student.toObject();
    delete obj.password;
    res.json({ student: obj });
  } catch (err) {
    console.error('Error fetching student by registerNo:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// POST /api/students/reset-password
// Body: { registerNo, newPassword }
// Header: x-admin-secret must match process.env.ADMIN_SECRET (or default 'dev-secret')
export const resetPasswordByRegisterNo = async (req, res) => {
  try {
    const adminSecret = process.env.ADMIN_SECRET || 'dev-secret';
    const provided = req.headers['x-admin-secret'];
    if (!provided || provided !== adminSecret) {
      return res.status(403).json({ message: 'Forbidden: invalid admin secret' });
    }

    const { registerNo, newPassword } = req.body;
    if (!registerNo || !newPassword) return res.status(400).json({ message: 'registerNo and newPassword are required' });

    const normalized = String(registerNo).trim();
    const student = await Student.findOne({ registerNo: normalized });
    if (!student) return res.status(404).json({ message: 'Student not found' });

    const salt = await bcrypt.genSalt(10);
    const hashed = await bcrypt.hash(newPassword, salt);
    student.password = hashed;
    await student.save();

    const obj = student.toObject();
    delete obj.password;
    res.json({ message: 'Password updated', student: obj });
  } catch (err) {
    console.error('Error resetting password:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// GET /api/students
export const getStudents = async (req, res) => {
  try {
    const students = await Student.find().sort({ createdAt: -1 });
    res.json(students);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/students/:id
export const getStudentById = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ message: "Student not found" });
    res.json(student);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// PUT /api/students/:id
export const updateStudent = async (req, res) => {
  try {
    const updateData = { ...req.body };
    // If password provided during update, hash it
    if (updateData.password) {
      const salt = await bcrypt.genSalt(10);
      updateData.password = await bcrypt.hash(updateData.password, salt);
    } else {
      // don't send empty password to DB
      delete updateData.password;
    }

    const updated = await Student.findByIdAndUpdate(req.params.id, updateData, { new: true });
    if (!updated) return res.status(404).json({ message: 'Student not found' });
    const studentObj = updated.toObject();
    delete studentObj.password;
    res.status(200).json({ message: "Student updated successfully", student: studentObj });
  } catch (error) {
    console.error('Update error:', error);
    res.status(400).json({ message: error.message || 'Error updating student' });
  }
};

// DELETE /api/students/:id
export const deleteStudent = async (req, res) => {
  try {
    await Student.findByIdAndDelete(req.params.id);
    res.json({ message: "Student deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/students/batches
export const getDistinctBatches = async (req, res) => {
  try {
    const batches = await Student.distinct('batch');
    const cleaned = (batches || []).filter(b => b !== undefined && b !== null).map(b => String(b).trim()).filter(Boolean);
    // simple sort (numeric-like values first)
    cleaned.sort((a, b) => a.localeCompare(b));
    res.json(cleaned);
  } catch (error) {
    console.error('Error fetching distinct batches:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
