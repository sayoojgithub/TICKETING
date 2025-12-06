// routes/executiveRoutes.js
import express from "express";
import { authMiddleware } from "../middleware/authMiddleware.js";
import {
  getAssignedEnquiries,
  getAssignedEnquiryById,
  saveTicketingResponse,
} from "../controllers/ticketingController.js";
const router = express.Router();

router.get("/enquiries/assigned", authMiddleware, getAssignedEnquiries);
router.get("/enquiries/:id", authMiddleware, getAssignedEnquiryById);
router.put(
  "/enquiries/:id/ticketing-response",
  authMiddleware,
  saveTicketingResponse
);
export default router;
