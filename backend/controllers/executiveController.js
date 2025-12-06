// controllers/executiveEnquiryController.js
import Enquiry from "../models/enquiryModel.js";
import Executive from "../models/executiveModel.js";
import TicketingStaff from "../models/ticketingStaffModel.js";
import AssignmentCounter from "../models/assignmentCounterModel.js";
const ensureExecutive = async (req) => {
  if (!req.userId || req.userRole !== "executive") {
    const error = new Error("Not authorized as executive");
    error.statusCode = 403;
    throw error;
  }

  const exec = await Executive.findById(req.userId);
  if (!exec) {
    const error = new Error("Executive not found");
    error.statusCode = 403;
    throw error;
  }

  return exec;
};

// POST /api/v1/executive/enquiries
export const createEnquiry = async (req, res) => {
  try {
    const exec = await ensureExecutive(req);

    const { clientId, clientName, pax, enquiryDate, urgency, days } = req.body;

    if (
      !clientId ||
      !clientName ||
      !pax ||
      !enquiryDate ||
      !Array.isArray(days) ||
      days.length === 0
    ) {
      return res.status(400).json({
        message:
          "clientId, clientName, pax, enquiryDate and at least one day are required",
      });
    }

    const parsedEnquiryDate = new Date(enquiryDate);

    const formattedDays = days.map((d) => ({
      dayNumber: d.dayNumber,
      date: new Date(d.date),
      type: d.type,
      from: d.type === "travel" ? d.from : null,
      to: d.type === "travel" ? d.to : null,
      mode: d.type === "travel" ? d.mode : null,
    }));
    // 🔹 1) Get all ACTIVE ticketing staff
    const activeStaff = await TicketingStaff.find({ isActive: true })
      .sort({ createdAt: 1 }) // stable order
      .lean();

    // ❗ If no active staff → block enquiry creation
    if (activeStaff.length === 0) {
      return res.status(409).json({
        message: "No active ticketing staff found. Please contact admin.",
      });
    }

    // 🔹 2) Atomically increment a counter to pick staff in round-robin
    const counter = await AssignmentCounter.findOneAndUpdate(
      { _id: "ticketingStaff" },
      { $inc: { seq: 1 } },
      { upsert: true, new: true }
    );

    const index = counter.seq % activeStaff.length;
    const chosenStaff = activeStaff[index];

    const assignedStaffId = chosenStaff._id;
    const assignedAt = new Date();

    // 🔹 3) Create enquiry with assigned ticketing staff
    const enquiry = await Enquiry.create({
      executive: exec._id,
      clientId,
      clientName,
      pax,
      enquiryDate: parsedEnquiryDate,
      urgency: urgency || "non-urgent",
      days: formattedDays,
      ticketingStaff: assignedStaffId, // 👈 needs to exist in Enquiry schema
      ticketingAssignedAt: assignedAt, // 👈 optional field in schema
    });
    res.status(201).json({
      message: "Enquiry created successfully",
      enquiry,
    });
  } catch (err) {
    console.error("Create enquiry error:", err);
    res
      .status(err.statusCode || 500)
      .json({ message: err.message || "Server error" });
  }
};

// GET /api/v1/executive/enquiries?page=&limit=&clientName=&clientId=&enquiryDate=&responseStatus=
export const listEnquiries = async (req, res) => {
  try {
    const exec = await ensureExecutive(req);

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 4;

    const { clientName, clientId, enquiryDate, responseStatus } = req.query;

    const filter = { executive: exec._id };

    if (clientName) {
      filter.clientName = { $regex: clientName, $options: "i" };
    }

    if (clientId) {
      filter.clientId = { $regex: clientId, $options: "i" };
    }

    if (enquiryDate) {
      // enquiryDate is expected as "YYYY-MM-DD" from the date input
      const start = new Date(enquiryDate);
      const end = new Date(enquiryDate);
      end.setDate(end.getDate() + 1);

      filter.enquiryDate = { $gte: start, $lt: end };
    }

    // NEW: filter by response status using enquiryResponseStatus
    if (responseStatus === "with-response") {
      filter.enquiryResponseStatus = true;
    } else if (responseStatus === "pending-response") {
      filter.enquiryResponseStatus = false;
    }

    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      Enquiry.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Enquiry.countDocuments(filter),
    ]);

    res.json({
      items,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    });
  } catch (err) {
    console.error("List enquiries error:", err);
    res
      .status(err.statusCode || 500)
      .json({ message: err.message || "Server error" });
  }
};

// GET /api/v1/executive/enquiries/:id
export const getEnquiryById = async (req, res) => {
  try {
    const exec = await ensureExecutive(req);
    const { id } = req.params;

    const enquiry = await Enquiry.findOne({
      _id: id,
      executive: exec._id, // ensure this enquiry belongs to this executive
    }).lean();

    if (!enquiry) {
      return res.status(404).json({ message: "Enquiry not found" });
    }

    res.json({ enquiry });
  } catch (err) {
    console.error("Get enquiry by id error:", err);
    res
      .status(err.statusCode || 500)
      .json({ message: err.message || "Server error" });
  }
};
