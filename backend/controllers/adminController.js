// controllers/adminController.js
import bcrypt from "bcryptjs";
import Admin from "../models/adminModel.js";
import Executive from "../models/executiveModel.js";
import TicketingStaff from "../models/ticketingStaffModel.js";
import TicketingSalesPerson from "../models/ticketingSalesPersonModel.js";
import Enquiry from "../models/enquiryModel.js";
import PDFDocument from "pdfkit";
const ensureAdmin = async (req) => {
  if (!req.userId || req.userRole !== "admin") {
    const error = new Error("Not authorized as admin");
    error.statusCode = 403;
    throw error;
  }

  const admin = await Admin.findById(req.userId);
  if (!admin) {
    const error = new Error("Admin not found");
    error.statusCode = 403;
    throw error;
  }

  return admin;
};
// 🔍 Check username/email is not used in ANY of the three schemas
const checkUserExistsInAnyRole = async (username) => {
  // you can normalize if you want, e.g. const u = username.trim().toLowerCase();
  const u = username.trim();

  const [exec, staff, sales] = await Promise.all([
    Executive.findOne({ username: u }).select("_id").lean(),
    TicketingStaff.findOne({ username: u }).select("_id").lean(),
    TicketingSalesPerson.findOne({ username: u }).select("_id").lean(),
  ]);

  return !!(exec || staff || sales);
};

// -------- EXECUTIVES --------

// POST /api/v1/admin/executives
export const createExecutive = async (req, res) => {
  try {
    await ensureAdmin(req);

    const { name, username, password } = req.body;
    if (!name || !username || !password) {
      return res
        .status(400)
        .json({ message: "Name, username and password are required" });
    }
    const trimmedUsername = username.trim();
    // ❗ Check username across Executive, TicketingStaff, TicketingSalesPerson
    const exists = await checkUserExistsInAnyRole(trimmedUsername);
    if (exists) {
      return res.status(409).json({ message: "Username is already in use" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const exec = await Executive.create({
      name,
      username,
      password: hashedPassword,
    });

    res.status(201).json({
      message: "Executive created successfully",
      executive: {
        _id: exec._id,
        name: exec.name,
        username: exec.username,
        role: exec.role,
        isActive: exec.isActive,
      },
    });
  } catch (err) {
    console.error("Create executive error:", err);
    res
      .status(err.statusCode || 500)
      .json({ message: err.message || "Server error" });
  }
};

// GET /api/v1/admin/executives?page=&limit=&search=
export const listExecutives = async (req, res) => {
  try {
    await ensureAdmin(req);

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 4;
    const search = req.query.search || "";

    const filter = {};
    if (search) {
      // 🔍 search by NAME
      filter.name = { $regex: search, $options: "i" };
      // If you want both name & username, you could use:
      // filter.$or = [
      //   { name: { $regex: search, $options: "i" } },
      //   { username: { $regex: search, $options: "i" } },
      // ];
    }

    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      Executive.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Executive.countDocuments(filter),
    ]);

    res.json({
      items,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    });
  } catch (err) {
    console.error("List executives error:", err);
    res
      .status(err.statusCode || 500)
      .json({ message: err.message || "Server error" });
  }
};

// PATCH /api/v1/admin/executives/:id/status
export const toggleExecutiveStatus = async (req, res) => {
  try {
    await ensureAdmin(req);

    const { id } = req.params;
    const { isActive } = req.body;

    const exec = await Executive.findByIdAndUpdate(
      id,
      { isActive },
      { new: true }
    );

    if (!exec) {
      return res.status(404).json({ message: "Executive not found" });
    }

    res.json({
      message: "Executive status updated",
      executive: {
        _id: exec._id,
        name: exec.name,
        username: exec.username,
        role: exec.role,
        isActive: exec.isActive,
      },
    });
  } catch (err) {
    console.error("Toggle executive status error:", err);
    res
      .status(err.statusCode || 500)
      .json({ message: err.message || "Server error" });
  }
};

// -------- TICKETING STAFF --------

// POST /api/v1/admin/ticketing-staff
export const createTicketingStaff = async (req, res) => {
  try {
    await ensureAdmin(req);

    const { name, username, password } = req.body;
    if (!name || !username || !password) {
      return res
        .status(400)
        .json({ message: "Name, username and password are required" });
    }
    const trimmedUsername = username.trim();
    // ❗ Check username across all three roles
    const exists = await checkUserExistsInAnyRole(trimmedUsername);
    if (exists) {
      return res.status(409).json({ message: "Username is already in use" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const staff = await TicketingStaff.create({
      name,
      username,
      password: hashedPassword,
    });

    res.status(201).json({
      message: "Ticketing staff created successfully",
      staff: {
        _id: staff._id,
        name: staff.name,
        username: staff.username,
        role: staff.role,
        isActive: staff.isActive,
      },
    });
  } catch (err) {
    console.error("Create ticketing staff error:", err);
    res
      .status(err.statusCode || 500)
      .json({ message: err.message || "Server error" });
  }
};

// GET /api/v1/admin/ticketing-staff?page=&limit=&search=
export const listTicketingStaff = async (req, res) => {
  try {
    await ensureAdmin(req);

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 4;
    const search = req.query.search || "";

    const filter = {};
    if (search) {
      // 🔍 search by NAME
      filter.name = { $regex: search, $options: "i" };
    }

    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      TicketingStaff.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      TicketingStaff.countDocuments(filter),
    ]);

    res.json({
      items,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    });
  } catch (err) {
    console.error("List ticketing staff error:", err);
    res
      .status(err.statusCode || 500)
      .json({ message: err.message || "Server error" });
  }
};

// PATCH /api/v1/admin/ticketing-staff/:id/status
export const toggleTicketingStatus = async (req, res) => {
  try {
    await ensureAdmin(req);

    const { id } = req.params;
    const { isActive } = req.body;

    const staff = await TicketingStaff.findByIdAndUpdate(
      id,
      { isActive },
      { new: true }
    );

    if (!staff) {
      return res.status(404).json({ message: "Ticketing staff not found" });
    }

    res.json({
      message: "Ticketing staff status updated",
      staff: {
        _id: staff._id,
        name: staff.name,
        username: staff.username,
        role: staff.role,
        isActive: staff.isActive,
      },
    });
  } catch (err) {
    console.error("Toggle ticketing staff status error:", err);
    res
      .status(err.statusCode || 500)
      .json({ message: err.message || "Server error" });
  }
};

// POST /api/v1/admin/ticketing-sales
export const createTicketingSales = async (req, res) => {
  try {
    await ensureAdmin(req);

    const { name, username, password } = req.body;
    if (!name || !username || !password) {
      return res
        .status(400)
        .json({ message: "Name, username and password are required" });
    }
    const trimmedUsername = username.trim();

    // ❗ Check username across all three roles
    const exists = await checkUserExistsInAnyRole(trimmedUsername);
    if (exists) {
      return res.status(409).json({ message: "Username is already in use" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const sales = await TicketingSalesPerson.create({
      name,
      username,
      password: hashedPassword,
    });

    res.status(201).json({
      message: "Ticketing sales person created successfully",
      salesPerson: {
        _id: sales._id,
        name: sales.name,
        username: sales.username,
        role: sales.role, // "ticketingsales"
        isActive: sales.isActive,
      },
    });
  } catch (err) {
    console.error("Create ticketing sales person error:", err);
    res
      .status(err.statusCode || 500)
      .json({ message: err.message || "Server error" });
  }
};

// GET /api/v1/admin/ticketing-sales?page=&limit=&search=
export const listTicketingSales = async (req, res) => {
  try {
    await ensureAdmin(req);

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 4;
    const search = req.query.search || "";

    const filter = {};
    if (search) {
      filter.name = { $regex: search, $options: "i" };
    }

    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      TicketingSalesPerson.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      TicketingSalesPerson.countDocuments(filter),
    ]);

    res.json({
      items,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    });
  } catch (err) {
    console.error("List ticketing sales person error:", err);
    res
      .status(err.statusCode || 500)
      .json({ message: err.message || "Server error" });
  }
};

// PATCH /api/v1/admin/ticketing-sales/:id/status
export const toggleTicketingSalesStatus = async (req, res) => {
  try {
    await ensureAdmin(req);

    const { id } = req.params;
    const { isActive } = req.body;

    const sales = await TicketingSalesPerson.findByIdAndUpdate(
      id,
      { isActive },
      { new: true }
    );

    if (!sales) {
      return res
        .status(404)
        .json({ message: "Ticketing sales person not found" });
    }

    res.json({
      message: "Ticketing sales person status updated",
      salesPerson: {
        _id: sales._id,
        name: sales.name,
        username: sales.username,
        role: sales.role,
        isActive: sales.isActive,
      },
    });
  } catch (err) {
    console.error("Toggle ticketing sales person status error:", err);
    res
      .status(err.statusCode || 500)
      .json({ message: err.message || "Server error" });
  }
};

// helper to build common filter from query
const buildEnquiryAdminFilter = async (query) => {
  const {
    clientId,
    clientName,
    executiveName,
    staffName,
    enquiryDate,
    responseStatus,
  } = query;

  const filter = {};

  if (clientId) {
    filter.clientId = { $regex: clientId, $options: "i" };
  }
  if (clientName) {
    filter.clientName = { $regex: clientName, $options: "i" };
  }

  // Response status: responded/pending
  if (responseStatus === "responded") {
    filter.enquiryResponseStatus = true;
  } else if (responseStatus === "pending") {
    filter.enquiryResponseStatus = false;
  }

  // Date filter
  if (enquiryDate) {
    const start = new Date(enquiryDate);
    const end = new Date(enquiryDate);
    end.setDate(end.getDate() + 1);
    filter.enquiryDate = { $gte: start, $lt: end };
  }

  // Executive name filter → get matching IDs
  if (executiveName) {
    const execs = await Executive.find({
      name: { $regex: executiveName, $options: "i" },
    })
      .select("_id")
      .lean();
    const execIds = execs.map((e) => e._id);
    // If no exec matches, no results
    if (execIds.length === 0) {
      filter.executive = { $in: [] };
    } else {
      filter.executive = { $in: execIds };
    }
  }

  // Ticketing staff name filter → get matching IDs
  if (staffName) {
    const staff = await TicketingStaff.find({
      name: { $regex: staffName, $options: "i" },
    })
      .select("_id")
      .lean();
    const staffIds = staff.map((s) => s._id);
    if (staffIds.length === 0) {
      filter.ticketingStaff = { $in: [] };
    } else {
      filter.ticketingStaff = { $in: staffIds };
    }
  }

  return filter;
};

// GET /api/v1/admin/enquiries?page=&limit=&clientId=&clientName=&executiveName=&staffName=&enquiryDate=&responseStatus=
export const listAdminEnquiries = async (req, res) => {
  try {
    await ensureAdmin(req);

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const filter = await buildEnquiryAdminFilter(req.query);

    const [itemsRaw, total] = await Promise.all([
      Enquiry.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate("executive", "name")
        .populate("ticketingStaff", "name")
        .lean(),
      Enquiry.countDocuments(filter),
    ]);

    const items = itemsRaw.map((e) => ({
      _id: e._id,
      clientId: e.clientId,
      clientName: e.clientName,
      enquiryDate: e.enquiryDate,
      createdAt: e.createdAt,
      enquiryResponseStatus: e.enquiryResponseStatus || false,
      executiveName: e.executive?.name || "",
      ticketingStaffName: e.ticketingStaff?.name || "",
    }));

    res.json({
      items,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    });
  } catch (err) {
    console.error("Admin list enquiries error:", err);
    res
      .status(err.statusCode || 500)
      .json({ message: err.message || "Server error" });
  }
};

// GET /api/v1/admin/enquiries/export?...same filters...
export const exportAdminEnquiriesPdf = async (req, res) => {
  try {
    await ensureAdmin(req);

    const filter = await buildEnquiryAdminFilter(req.query);

    const enquiries = await Enquiry.find(filter)
      .sort({ createdAt: -1 })
      .populate("executive", "name")
      .populate("ticketingStaff", "name")
      .lean();

    // Set headers
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      'attachment; filename="enquiries-report.pdf"'
    );

    const doc = new PDFDocument({ margin: 40, size: "A4" });
    doc.pipe(res);

    const formatDate = (value) => {
      if (!value) return "-";
      const d = new Date(value);
      if (isNaN(d.getTime())) return "-";
      const day = String(d.getDate()).padStart(2, "0");
      const month = String(d.getMonth() + 1).padStart(2, "0");
      const year = d.getFullYear();
      return `${day}/${month}/${year}`;
    };

    const tableLeft = 40; // same as margin
    const tableRight = 555; // approx A4 width - margin
    const tableWidth = tableRight - tableLeft;
    const baseMinRowHeight = 18;

    // Base (relative) widths – these will be scaled to fit tableWidth
    const baseColumns = [
      { key: "clientId", label: "Client ID", width: 60 },
      { key: "clientName", label: "Client name", width: 120 },
      { key: "executive", label: "Executive", width: 120 },
      { key: "ticketingStaff", label: "Ticketing staff", width: 120 },
      { key: "date", label: "Date", width: 70 },
      { key: "status", label: "Status", width: 80 },
    ];

    // 🔧 Compute actual column widths so total == tableWidth
    const baseTotalWidth = baseColumns.reduce((sum, col) => sum + col.width, 0);
    const scale = tableWidth / baseTotalWidth;

    const columns = baseColumns.map((col) => ({
      ...col,
      width: Math.floor(col.width * scale),
    }));

    // Fix rounding diff on last column
    const diff = tableWidth - columns.reduce((sum, col) => sum + col.width, 0);
    columns[columns.length - 1].width += diff;

    const drawHeaderSection = () => {
      // Title
      doc
        .fontSize(20)
        .fillColor("#111827")
        .font("Helvetica-Bold")
        .text("Trippens - Enquiries Report", {
          align: "center",
        })
        .moveDown(0.3);

      // Sub / generated text
      doc
        .fontSize(10)
        .fillColor("#6b7280")
        .font("Helvetica")
        .text(`Generated at: ${new Date().toLocaleString()}`, {
          align: "center",
        })
        .moveDown(1);

      // Thin divider
      const y = doc.y;
      doc
        .moveTo(tableLeft, y)
        .lineTo(tableRight, y)
        .strokeColor("#e5e7eb")
        .lineWidth(1)
        .stroke()
        .moveDown(0.5);
    };

    const drawTableHeader = () => {
      const headerY = doc.y + 4;
      const headerHeight = 22;

      // Background bar for header
      doc
        .save()
        .rect(tableLeft, headerY - 4, tableWidth, headerHeight)
        .fill("#111827")
        .restore();

      // Column labels
      doc.fontSize(10).fillColor("#f9fafb").font("Helvetica-Bold");

      let x = tableLeft + 6;
      columns.forEach((col) => {
        doc.text(col.label, x, headerY, {
          width: col.width - 8,
          align: "left",
        });
        x += col.width;
      });

      doc.moveDown(1.6);
    };

    const ensureSpaceForRow = (rowHeightToCheck) => {
      const bottomMargin = 40;
      if (doc.y + rowHeightToCheck + 10 > doc.page.height - bottomMargin) {
        doc.addPage();
        drawTableHeader();
      }
    };

    // Draw top header & table header on first page
    drawHeaderSection();
    drawTableHeader();

    if (enquiries.length === 0) {
      doc
        .moveDown(2)
        .fontSize(12)
        .fillColor("#6b7280")
        .font("Helvetica")
        .text("No enquiries found for the selected filters.", {
          align: "center",
        });

      doc.end();
      return;
    }

    // Draw rows
    enquiries.forEach((e, index) => {
      const status = e.enquiryResponseStatus ? "Response received" : "Pending";

      const rowData = {
        clientId: e.clientId || "-",
        clientName: e.clientName || "-",
        executive: e.executive?.name || "-",
        ticketingStaff: e.ticketingStaff?.name || "-",
        date: formatDate(e.enquiryDate || e.createdAt),
        status,
      };

      // Prepare text for each cell
      doc.fontSize(9).font("Helvetica");
      const cellTexts = columns.map((col) => String(rowData[col.key] ?? ""));

      // 🔧 Compute dynamic row height based on tallest cell
      const cellHeights = cellTexts.map((txt, i) =>
        doc.heightOfString(txt, {
          width: columns[i].width - 8,
          align: "left",
        })
      );
      const rowHeight = Math.max(baseMinRowHeight, ...cellHeights) + 6; // padding

      ensureSpaceForRow(rowHeight);

      const rowY = doc.y + 2;

      // Alternating row background
      if (index % 2 === 0) {
        doc
          .save()
          .rect(tableLeft, rowY - 3, tableWidth, rowHeight)
          .fill("#f9fafb")
          .restore();
      }

      // Row text
      doc.fontSize(9).fillColor("#111827").font("Helvetica");

      let x = tableLeft + 6;
      cellTexts.forEach((txt, i) => {
        const col = columns[i];
        doc.text(txt, x, rowY, {
          width: col.width - 8,
          align: "left",
        });
        x += col.width;
      });

      // Row divider line (subtle)
      const lineY = rowY + rowHeight - 4;
      doc
        .moveTo(tableLeft, lineY)
        .lineTo(tableRight, lineY)
        .strokeColor("#e5e7eb")
        .lineWidth(0.5)
        .stroke();

      // Move cursor for next row
      doc.y = lineY + 2;
    });

    doc.end();
  } catch (err) {
    console.error("Admin export enquiries PDF error:", err);
    if (!res.headersSent) {
      res
        .status(err.statusCode || 500)
        .json({ message: err.message || "Server error" });
    } else {
      res.end();
    }
  }
};
