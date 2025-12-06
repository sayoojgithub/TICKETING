import Enquiry from "../models/enquiryModel.js";
import Executive from "../models/executiveModel.js";

// GET /ticketing/enquiries/assigned
export const getAssignedEnquiries = async (req, res) => {
  try {
    const ticketingStaffId = req.userId;

    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 4;

    const {
      clientName = "",
      clientId = "",
      enquiryDate = "",
      executiveName = "",
    } = req.query;

    const filter = {
      ticketingStaff: ticketingStaffId,
      enquiryResponseStatus: false,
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

    if (executiveName) {
      const execs = await Executive.find({
        name: { $regex: executiveName, $options: "i" },
      }).select("_id");

      const execIds = execs.map((e) => e._id);

      if (execIds.length === 0) {
        return res.json({
          items: [],
          total: 0,
          page,
          totalPages: 0,
        });
      }

      filter.executive = { $in: execIds };
    }

    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      Enquiry.find(filter)
        .sort({ urgency: -1, createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate("executive", "name username")
        .select(
          "clientId clientName pax enquiryDate urgency days submittedAt createdAt executive"
        )
        .lean(),
      Enquiry.countDocuments(filter),
    ]);

    return res.json({
      items,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    });
  } catch (err) {
    console.error("getAssignedEnquiries error:", err);
    return res
      .status(500)
      .json({ message: "Failed to load assigned enquiries." });
  }
};

// GET /ticketing/enquiries/:id
export const getAssignedEnquiryById = async (req, res) => {
  try {
    const ticketingStaffId = req.userId;
    const { id } = req.params;

    const enquiry = await Enquiry.findOne({
      _id: id,
      ticketingStaff: ticketingStaffId,
    });

    if (!enquiry) {
      return res.status(404).json({ message: "Enquiry not found." });
    }

    return res.json({ enquiry });
  } catch (err) {
    console.error("getAssignedEnquiryById error:", err);
    return res.status(500).json({ message: "Failed to load enquiry details." });
  }
};

// helper: cast response coming from frontend into schema-safe object
const mapDayResponseFromBody = (bodyResponse = {}, fallbackMode = null) => {
  if (!bodyResponse) return null;

  const mode = bodyResponse.mode || fallbackMode || null;

  return {
    status: bodyResponse.status || null,
    isDirect: bodyResponse.isDirect || "direct",
    amount:
      bodyResponse.amount !== undefined && bodyResponse.amount !== ""
        ? Number(bodyResponse.amount)
        : null,
    airline: bodyResponse.airline || "",
    trainName: bodyResponse.trainName || "",
    mode,
    connections: Array.isArray(bodyResponse.connections)
      ? bodyResponse.connections.map((c) => ({
          via: c.via || "",
          layover: c.layover || "",
          airline: c.airline || "",
          trainName: c.trainName || "",
          // 🔹 NEW: per-connection amount
          amount:
            c.amount !== undefined && c.amount !== "" ? Number(c.amount) : null,
        }))
      : [],
  };
};

const mapDaySuggestionsFromBody = (
  bodySuggestions = [],
  fallbackMode = null
) => {
  if (!Array.isArray(bodySuggestions)) return [];

  return bodySuggestions.map((s) => ({
    suggestedDate: s.suggestedDate ? new Date(s.suggestedDate) : null,
    isDirect: s.isDirect || "direct",
    amount: s.amount !== undefined && s.amount !== "" ? Number(s.amount) : null,
    airline: s.airline || "",
    trainName: s.trainName || "",
    mode: s.mode || fallbackMode || null,
    connections: Array.isArray(s.connections)
      ? s.connections.map((c) => ({
          via: c.via || "",
          layover: c.layover || "",
          airline: c.airline || "",
          trainName: c.trainName || "",
          // 🔹 NEW: per-connection amount
          amount:
            c.amount !== undefined && c.amount !== "" ? Number(c.amount) : null,
        }))
      : [],
  }));
};

// PUT /ticketing/enquiries/:id/ticketing-response
export const saveTicketingResponse = async (req, res) => {
  try {
    const ticketingStaffId = req.userId;
    const { id } = req.params;
    const { days } = req.body;

    if (!Array.isArray(days)) {
      return res.status(400).json({ message: "Days array is required." });
    }

    // ensure enquiry belongs to this ticketing staff
    const enquiry = await Enquiry.findOne({
      _id: id,
      ticketingStaff: ticketingStaffId,
    });

    if (!enquiry) {
      return res.status(404).json({ message: "Enquiry not found." });
    }

    // map incoming days by dayNumber for easy lookup
    const incomingByDayNumber = new Map();
    for (const d of days) {
      if (!d || typeof d.dayNumber !== "number") continue;

      const baseMode = d.mode || null;

      const mappedResponse = mapDayResponseFromBody(d.dayResponse, baseMode);
      const mappedSuggestions = mapDaySuggestionsFromBody(
        d.daySuggestions,
        baseMode
      );

      incomingByDayNumber.set(d.dayNumber, {
        dayResponse: mappedResponse,
        daySuggestions: mappedSuggestions,
      });
    }

    // update only dayResponse + daySuggestions; keep original plan data
    enquiry.days = enquiry.days.map((existingDay) => {
      const incoming = incomingByDayNumber.get(existingDay.dayNumber);
      if (!incoming) return existingDay;

      existingDay.dayResponse = incoming.dayResponse;
      existingDay.daySuggestions = incoming.daySuggestions;
      return existingDay;
    });

    enquiry.enquiryResponseStatus = true;
    await enquiry.save();

    return res.json({
      message: "Ticketing response saved successfully.",
      enquiry,
    });
  } catch (err) {
    console.error("saveTicketingResponse error:", err);
    return res
      .status(500)
      .json({ message: "Failed to save ticketing response." });
  }
};
