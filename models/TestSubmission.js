import mongoose from "mongoose";

const TestSubmissionSchema = new mongoose.Schema(
  {
    testId: { type: mongoose.Schema.Types.ObjectId, ref: "Test", required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    answers: { type: Array, default: [] }, // [{ questionId, answer }]
    score: { type: Number, default: 0 },
    startedAt: { type: Date, default: Date.now },
    submittedAt: { type: Date },
  },
  { timestamps: true }
);

const TestSubmission = mongoose.models.TestSubmission || mongoose.model("TestSubmission", TestSubmissionSchema);
export default TestSubmission;
