// controllers/ticketingSalesController.js
import Enquiry from "../models/enquiryModel.js";
import TicketingSalesPerson from "../models/ticketingSalesPersonModel.js";

const ensureTicketingSales = async (req) => {
  if (!req.userId || req.userRole !== "ticketingsales") {
    const error = new Error("Not authorized as ticketing sales");
    error.statusCode = 403;
    throw error;
  }

  const salesUser = await TicketingSalesPerson.findById(req.userId);
  if (!salesUser) {
    const error = new Error("Ticketing sales user not found");
    error.statusCode = 403;
    throw error;
  }

  return salesUser;
};

// GET /api/v1/ticketing-sales/enquiries?page=&limit=&clientName=&clientId=&enquiryDate=&salesStatus=
export const listSalesEnquiries = async (req, res) => {
  try {
    await ensureTicketingSales(req);

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;

    const { clientName, clientId, enquiryDate, salesStatus } = req.query;

    // only enquiries where ticketing has already responded
    const filter = {
      enquiryResponseStatus: true,
    };

    if (clientName) {
      filter.clientName = { $regex: clientName, $options: "i" };
    }

    if (clientId) {
      filter.clientId = { $regex: clientId, $options: "i" };
    }

    if (enquiryDate) {
      const start = new Date(enquiryDate);
      const end = new Date(enquiryDate);
      end.setDate(end.getDate() + 1);
      filter.enquiryDate = { $gte: start, $lt: end };
    }

    // 🔽 NEW: filter by client sales status
    //  - pending  => pending true, cancel false, booked false
    //  - booked   => booked true, pending false, cancel false
    //  - cancel   => cancel true, pending false, booked false
    if (salesStatus === "pending") {
      filter.enquiryPendingByClientStatus = true;
      filter.enquiryCancelByClientStatus = false;
      filter.enquiryBookedByClientStatus = false;
    } else if (salesStatus === "booked") {
      filter.enquiryBookedByClientStatus = true;
      filter.enquiryPendingByClientStatus = false;
      filter.enquiryCancelByClientStatus = false;
    } else if (salesStatus === "cancel") {
      filter.enquiryCancelByClientStatus = true;
      filter.enquiryPendingByClientStatus = false;
      filter.enquiryBookedByClientStatus = false;
    }
    // if "all" or missing -> no client-status filter (show all responded)

    const skip = (page - 1) * limit;

    const [rawItems, total] = await Promise.all([
      Enquiry.find(filter)
        .populate("executive", "name username")
        .populate("ticketingStaff", "name username")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Enquiry.countDocuments(filter),
    ]);

    const items = rawItems.map((e) => ({
      ...e,
      executiveName: e.executive
        ? e.executive.name || e.executive.username
        : "",
      ticketingStaffName: e.ticketingStaff
        ? e.ticketingStaff.name || e.ticketingStaff.username
        : "",
    }));

    res.json({
      items,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    });
  } catch (err) {
    console.error("Ticketing sales list enquiries error:", err);
    res
      .status(err.statusCode || 500)
      .json({ message: err.message || "Server error" });
  }
};

// GET /api/v1/ticketing-sales/enquiries/:id
export const getSalesEnquiryById = async (req, res) => {
  try {
    await ensureTicketingSales(req);
    const { id } = req.params;

    const enquiry = await Enquiry.findOne({
      _id: id,
      enquiryResponseStatus: true, // only those with response
    })
      .populate("executive", "name username")
      .populate("ticketingStaff", "name username")
      .lean();

    if (!enquiry) {
      return res.status(404).json({ message: "Enquiry not found" });
    }

    res.json({ enquiry });
  } catch (err) {
    console.error("Ticketing sales get enquiry error:", err);
    res
      .status(err.statusCode || 500)
      .json({ message: err.message || "Server error" });
  }
};

// 🔽 NEW: update client status from modal
// PATCH /api/v1/ticketing-sales/enquiries/:id/client-status
// body: { status: "pending" | "booked" | "cancel" }
export const updateSalesEnquiryClientStatus = async (req, res) => {
  try {
    await ensureTicketingSales(req);
    const { id } = req.params;
    const { status } = req.body;

    let update = {};

    if (status === "pending") {
      update = {
        enquiryPendingByClientStatus: true,
        enquiryBookedByClientStatus: false,
        enquiryCancelByClientStatus: false,
      };
    } else if (status === "booked") {
      update = {
        enquiryPendingByClientStatus: false,
        enquiryBookedByClientStatus: true,
        enquiryCancelByClientStatus: false,
      };
    } else if (status === "cancel") {
      update = {
        enquiryPendingByClientStatus: false,
        enquiryBookedByClientStatus: false,
        enquiryCancelByClientStatus: true,
      };
    } else {
      // optional: "clear" status: all false
      update = {
        enquiryPendingByClientStatus: false,
        enquiryBookedByClientStatus: false,
        enquiryCancelByClientStatus: false,
      };
    }

    const enquiry = await Enquiry.findOneAndUpdate(
      { _id: id, enquiryResponseStatus: true },
      { $set: update },
      { new: true }
    )
      .populate("executive", "name username")
      .populate("ticketingStaff", "name username")
      .lean();

    if (!enquiry) {
      return res.status(404).json({ message: "Enquiry not found" });
    }

    res.json({
      message: "Client status updated successfully",
      enquiry,
    });
  } catch (err) {
    console.error("Ticketing sales update client status error:", err);
    res
      .status(err.statusCode || 500)
      .json({ message: err.message || "Server error" });
  }
};
