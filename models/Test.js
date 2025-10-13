import mongoose from "mongoose";

const questionSchema = new mongoose.Schema({
  questionText: { type: String, required: true },
  options: [
    {
      text: { type: String, required: true },
      isCorrect: { type: Boolean, default: false },
    },
  ],
});

const testSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String },
  scheduledTime: { type: Date, required: true },
  duration: { type: Number, required: true }, // in minutes
  questions: [questionSchema],
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
});

const TestModel =
  mongoose.models.Test || mongoose.model("Test", testSchema);

export default TestModel;
