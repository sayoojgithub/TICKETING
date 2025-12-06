// routes/adminRoute.js
import express from "express";
import { authMiddleware } from "../middleware/authMiddleware.js";
import {
  createExecutive,
  listExecutives,
  toggleExecutiveStatus,
  createTicketingStaff,
  listTicketingStaff,
  toggleTicketingStatus,
  createTicketingSales,
  listTicketingSales,
  toggleTicketingSalesStatus,
  listAdminEnquiries,
  exportAdminEnquiriesPdf,
} from "../controllers/adminController.js";

const router = express.Router();

// Executives
router.post("/executives", authMiddleware, createExecutive);
router.get("/executives", authMiddleware, listExecutives);
router.patch("/executives/:id/status", authMiddleware, toggleExecutiveStatus);

// Ticketing staff
router.post("/ticketing-staff", authMiddleware, createTicketingStaff);
router.get("/ticketing-staff", authMiddleware, listTicketingStaff);
router.patch(
  "/ticketing-staff/:id/status",
  authMiddleware,
  toggleTicketingStatus
);
//Ticketing Sales
router.post("/ticketing-sales", authMiddleware, createTicketingSales);
router.get("/ticketing-sales", authMiddleware, listTicketingSales);
router.patch(
  "/ticketing-sales/:id/status",
  authMiddleware,
  toggleTicketingSalesStatus
);
//Enquiries
router.get("/enquiries", authMiddleware, listAdminEnquiries);
router.get("/enquiries/export", authMiddleware, exportAdminEnquiriesPdf);

export default router;
