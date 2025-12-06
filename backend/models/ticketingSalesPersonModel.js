// models/ticketingSalesPersonModel.js
import mongoose from "mongoose";

const ticketingSalesPersonSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      index: true,
    },
    username: {
      type: String,
      required: true,
      index: true,
    },
    password: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      default: "ticketingsales", // 👈 main difference
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

export default mongoose.model(
  "TicketingSalesPerson",
  ticketingSalesPersonSchema
);
