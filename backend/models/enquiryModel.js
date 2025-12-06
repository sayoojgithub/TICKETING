// models/enquiryModel.js
import mongoose from "mongoose";

const { Schema } = mongoose;

// Connection for flights/trains
const EnquiryConnectionSchema = new Schema(
  {
    via: { type: String, default: "" },
    layover: { type: String, default: "" },
    airline: { type: String, default: "" },
    trainName: { type: String, default: "" },
    amount: {
      type: Number,
      default: null,
    },
  },
  { _id: false }
);

// Real response given by ticketing staff for that day
const EnquiryDayResponseSchema = new Schema(
  {
    status: {
      type: String,
      enum: ["available", "not-available"],
      default: null,
    },
    isDirect: {
      type: String,
      enum: ["direct", "connection"],
      default: "direct",
    },
    amount: {
      type: Number,
      default: null,
    },
    airline: {
      type: String,
      default: "",
    },
    trainName: {
      type: String,
      default: "",
    },
    mode: {
      type: String,
      enum: ["train", "flight", "both", null],
      default: null,
    },
    connections: {
      type: [EnquiryConnectionSchema],
      default: [],
    },
  },
  { _id: false }
);

// Suggestions when not available
const EnquiryDaySuggestionSchema = new Schema(
  {
    suggestedDate: {
      type: Date,
      default: null,
    },
    isDirect: {
      type: String,
      enum: ["direct", "connection"],
      default: "direct",
    },
    amount: {
      type: Number,
      default: null,
    },
    airline: {
      type: String,
      default: "",
    },
    trainName: {
      type: String,
      default: "",
    },
    mode: {
      type: String,
      enum: ["train", "flight", "both", null],
      default: null,
    },
    connections: {
      type: [EnquiryConnectionSchema],
      default: [],
    },
  },
  { _id: false }
);

const EnquiryDaySchema = new Schema(
  {
    dayNumber: {
      type: Number,
      required: true,
    },
    date: {
      type: Date,
      required: true,
    },
    type: {
      type: String,
      enum: ["travel", "tour"],
      required: true,
    },
    from: {
      type: String,
      default: null,
    },
    to: {
      type: String,
      default: null,
    },
    mode: {
      type: String,
      enum: ["train", "flight", "both", null],
      default: null,
    },

    // 🔽 NEW: ticketing real response per day
    dayResponse: {
      type: EnquiryDayResponseSchema,
      default: null,
    },

    // 🔽 NEW: suggestions for that day (only used when not-available)
    daySuggestions: {
      type: [EnquiryDaySuggestionSchema],
      default: [],
    },
  },
  { _id: false }
);

const EnquirySchema = new Schema(
  {
    executive: {
      type: Schema.Types.ObjectId,
      ref: "Executive",
      required: true, // executiveId from req.userId
    },
    ticketingStaff: {
      type: Schema.Types.ObjectId,
      ref: "TicketingStaff",
      index: true,
      default: null,
    },
    ticketingAssignedAt: {
      type: Date,
      default: null,
    },
    enquiryResponseStatus: {
      type: Boolean,
      default: false,
    },
    enquiryPendingByClientStatus: {
      type: Boolean,
      default: false,
    },
    enquiryCancelByClientStatus: {
      type: Boolean,
      default: false,
    },
    enquiryBookedByClientStatus: {
      type: Boolean,
      default: false,
    },
    clientId: {
      type: String,
      required: true,
      index: true,
    },
    clientName: {
      type: String,
      required: true,
      index: true,
    },
    pax: {
      type: Number,
      required: true,
    },
    enquiryDate: {
      type: Date,
      required: true,
      index: true,
    },
    urgency: {
      type: String,
      enum: ["urgent", "non-urgent"],
      default: "non-urgent",
    },
    days: {
      type: [EnquiryDaySchema],
      validate: {
        validator: function (v) {
          return Array.isArray(v) && v.length > 0;
        },
        message: "At least one day is required",
      },
    },
    submittedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true, // createdAt = date & time of submission
  }
);

export default mongoose.model("Enquiry", EnquirySchema);
