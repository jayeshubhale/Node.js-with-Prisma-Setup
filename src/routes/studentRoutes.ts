import { Router } from "express";
import { createStudent, getAllStudents } from "../controllers/studentController";

const router = Router();

// Create a student
router.post("/createStudent", createStudent);

// Get all students
router.get("/getAllStudents", getAllStudents);

export default router;