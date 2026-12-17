import express from "express";
import {
  getAllNotes,
  getNotesById,
  createNote,
  incrementStar,
  updateNote,
  deleteNote,
} from "../controllers/noteController.js";
import { verifyAdmin } from "./authRoutes.js";

const router = express.Router();

router.get("/", getAllNotes);
router.get("/:id", getNotesById);
router.post("/", createNote);
router.patch("/:id/star", incrementStar);
router.put("/:id", verifyAdmin, updateNote);
router.delete("/:id", verifyAdmin, deleteNote);

export default router;
