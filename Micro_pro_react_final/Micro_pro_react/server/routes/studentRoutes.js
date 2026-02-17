import express from "express";
import * as studentController from "../controllers/studentController.js";
import * as studentControllerMock from "../controllers/studentControllerMock.js";

// Use mock controller by default. In production, switch to studentController
const controller = studentControllerMock;

const {
  createStudent,
  getStudents,
  getDistinctBatches,
  getStudentById,
  updateStudent,
  deleteStudent,
  loginStudent,
  getStudentByRegisterNo,
  resetPasswordByRegisterNo,
} = controller;

const router = express.Router();

router.post("/", createStudent);
router.post("/login", loginStudent);
router.get("/register/:registerNo", getStudentByRegisterNo);
router.post("/reset-password", resetPasswordByRegisterNo);
router.get('/batches', getDistinctBatches);
router.get("/", getStudents);
router.get("/:id", getStudentById);
router.put("/:id", updateStudent);
router.delete("/:id", deleteStudent);

export default router;
