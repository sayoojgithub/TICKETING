import mongoose from "mongoose";

const { Schema } = mongoose;

const assignmentCounterSchema = new Schema({
  _id: {
    type: String,
    required: true,
  },
  seq: {
    type: Number,
    default: 0,
  },
});

export default mongoose.model("AssignmentCounter", assignmentCounterSchema);
