import mockDB, { initMockDB } from "../config/mockDB.js";
import bcrypt from 'bcryptjs';

// Initialize mock database
initMockDB();

// POST /api/students
export const createStudent = async (req, res) => {
  try {
    const { registerNo } = req.body;

    // Prevent duplicate registration by registerNo
    if (!registerNo) {
      return res.status(400).json({ message: "registerNo is required" });
    }

    const normalizedRegisterNo = String(registerNo).trim();

    const existing = mockDB.students.find(s => s.registerNo === normalizedRegisterNo);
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
    const student = {
      _id: String(mockDB.nextStudentId++),
      ...rest,
      registerNo: normalizedRegisterNo,
      password: hashed,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    mockDB.students.push(student);

    // Do not send password back to client
    const studentObj = { ...student };
    delete studentObj.password;

    res.status(201).json({ message: "Student registered successfully", student: studentObj });
  } catch (error) {
    console.error('Create student error:', error);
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

    const student = mockDB.students.find(s => s.registerNo === normalizedRegisterNo);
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

    const studentObj = { ...student };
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

    const student = mockDB.students.find(s => s.registerNo === registerNo);
    if (!student) return res.status(404).json({ message: 'Student not found' });

    const obj = { ...student };
    delete obj.password;
    res.json({ student: obj });
  } catch (err) {
    console.error('Error fetching student by registerNo:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// POST /api/students/reset-password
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
    const student = mockDB.students.find(s => s.registerNo === normalized);
    if (!student) return res.status(404).json({ message: 'Student not found' });

    const salt = await bcrypt.genSalt(10);
    const hashed = await bcrypt.hash(newPassword, salt);
    student.password = hashed;
    student.updatedAt = new Date();

    const obj = { ...student };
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
    const students = mockDB.students.map(s => {
      const obj = { ...s };
      delete obj.password;
      return obj;
    }).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    res.json(students);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/students/:id
export const getStudentById = async (req, res) => {
  try {
    const student = mockDB.students.find(s => s._id === req.params.id);
    if (!student) return res.status(404).json({ message: "Student not found" });
    const obj = { ...student };
    delete obj.password;
    res.json(obj);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// PUT /api/students/:id
export const updateStudent = async (req, res) => {
  try {
    const student = mockDB.students.find(s => s._id === req.params.id);
    if (!student) return res.status(404).json({ message: 'Student not found' });

    const updateData = { ...req.body };
    
    // If password provided during update, hash it
    if (updateData.password) {
      const salt = await bcrypt.genSalt(10);
      updateData.password = await bcrypt.hash(updateData.password, salt);
    } else {
      // don't modify password
      delete updateData.password;
    }

    // Update student object
    Object.assign(student, updateData);
    student.updatedAt = new Date();

    const studentObj = { ...student };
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
    const index = mockDB.students.findIndex(s => s._id === req.params.id);
    if (index === -1) return res.status(404).json({ message: 'Student not found' });
    mockDB.students.splice(index, 1);
    res.json({ message: "Student deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/students/batches
export const getDistinctBatches = async (req, res) => {
  try {
    const batches = [...new Set(mockDB.students.map(s => s.batch).filter(Boolean))];
    const cleaned = batches.filter(b => b !== undefined && b !== null).map(b => String(b).trim()).filter(Boolean);
    cleaned.sort((a, b) => a.localeCompare(b));
    res.json(cleaned);
  } catch (error) {
    console.error('Error fetching distinct batches:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
