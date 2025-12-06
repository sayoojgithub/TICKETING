import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import Admin from "../models/adminModel.js";
import Executive from "../models/executiveModel.js";
import TicketingStaff from "../models/ticketingStaffModel.js";
import TicketingSalesPerson from "../models/ticketingSalesPersonModel.js";

export const login = async (req, res) => {
  const { username, password } = req.body;

  try {
    if (!username || !password) {
      return res.status(400).json({
        message: "Username and password are required",
      });
    }

    const userModels = [
      { model: Admin, role: "admin" },
      { model: Executive, role: "executive" },
      { model: TicketingStaff, role: "ticketingstaff" },
      { model: TicketingSalesPerson, role: "ticketingsales" },
    ];

    let user = null;
    let role = null;

    for (const entry of userModels) {
      const found = await entry.model.findOne({ username }).lean();

      if (found) {
        if (entry.role !== "admin" && found.isActive === false) {
          return res
            .status(403)
            .json({ message: "Your account is inactive. Contact admin." });
        }
        const isMatch = await bcrypt.compare(password, found.password);

        if (!isMatch) {
          return res.status(401).json({ message: "Invalid credentials" });
        }

        user = found;
        role = entry.role;
        break;
      }
    }

    if (!user) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const payload = {
      _id: user._id,
      role,
      username: user.username,
    };

    const token = jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: "1d",
    });

    res
      .cookie("token", token, {
        httpOnly: true,
        secure: false,
        sameSite: "lax",
        maxAge: 24 * 60 * 60 * 1000,
      })
      .status(200)
      .json({
        message: "Login successful",
        role,
      });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

export const getMe = async (req, res) => {
  const token = req.cookies.token;
  if (!token) return res.status(401).json({ message: "Not authenticated" });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    res.status(200).json({ role: decoded.role, userId: decoded._id });
  } catch (err) {
    return res.status(401).json({ message: "Invalid token" });
  }
};

export const logout = (req, res) => {
  // Clear the auth cookie
  res
    .clearCookie("token", {
      httpOnly: true,
      secure: false, // set true in production with HTTPS
      sameSite: "lax",
    })
    .status(200)
    .json({ message: "Logged out successfully" });
};
