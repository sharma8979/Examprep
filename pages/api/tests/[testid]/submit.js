import dbConnect from "@/lib/dbConnect";
import TestModel from "@/models/Test";
import SubmissionModel from "@/models/Submission"; // if not made, we’ll create it next

export default async function handler(req, res) {
  await dbConnect();

  const { testId } = req.query;

  if (req.method === "POST") {
    try {
      const { answers } = req.body;
      const test = await TestModel.findById(testId);

      if (!test) return res.status(404).json({ error: "Test not found" });

      let correctCount = 0;

      test.questions.forEach((q) => {
        if (answers[q._id] && answers[q._id] === q.correctAnswer) correctCount++;
      });

      const submission = new SubmissionModel({
        testId,
        answers,
        score: correctCount,
        submittedAt: new Date(),
      });

      await submission.save();

      res.status(200).json({ success: true, score: correctCount });
    } catch (error) {
      res.status(500).json({ error: "Submission failed", details: error.message });
    }
  } else {
    res.setHeader("Allow", ["POST"]);
    res.status(405).json({ error: `Method ${req.method} Not Allowed` });
  }
}
