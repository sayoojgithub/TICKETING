// routes/ticketingSalesRoutes.js
import express from "express";
import { authMiddleware } from "../middleware/authMiddleware.js";
import {
  listSalesEnquiries,
  getSalesEnquiryById,
  updateSalesEnquiryClientStatus,
} from "../controllers/ticketingSalesController.js";

const router = express.Router();

router.get("/enquiries", authMiddleware, listSalesEnquiries);
router.get("/enquiries/:id", authMiddleware, getSalesEnquiryById);
router.patch(
  "/enquiries/:id/client-status",
  authMiddleware,
  updateSalesEnquiryClientStatus
);

export default router;
