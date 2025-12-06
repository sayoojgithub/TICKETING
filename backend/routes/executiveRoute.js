// routes/executiveRoutes.js
import express from "express";
import { authMiddleware } from "../middleware/authMiddleware.js";
import {
  createEnquiry,
  listEnquiries,
  getEnquiryById,
} from "../controllers/executiveController.js";

const router = express.Router();

router.post("/enquiries", authMiddleware, createEnquiry);
router.get("/enquiries", authMiddleware, listEnquiries);
router.get("/enquiries/:id", authMiddleware, getEnquiryById);

export default router;
