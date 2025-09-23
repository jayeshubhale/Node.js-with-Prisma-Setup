import { Request, Response } from "express";
import { sendError, sendResponse } from "../utils/responseHelper";
import prisma from "../config/db";

// Create a new student
export const createStudent = async (req: Request, res: Response) => {
      try {
            const { firstName, lastName, email, gender } = req.body;

            const student = await prisma.my_student.create({
                  data: {
                        firstName,
                        lastName,
                        email,
                        gender,
                  },
            });

            return sendResponse(res, student, "Student created successfully", 201);
      } catch (error: any) {
            console.error("Error in createStudent:", error);
            return sendError(res, "Internal Server Error", error.message, 500);
      }
};

// Get all students
export const getAllStudents = async (req: Request, res: Response) => {
      try {
            const students = await prisma.my_student.findMany();
            return sendResponse(res, students, "Students fetched successfully", 200);
      } catch (error: any) {
            console.error("Error in getAllStudents:", error);
            return sendError(res, "Internal Server Error", error.message, 500);
      }
};
