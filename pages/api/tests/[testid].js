import dbConnect from "@/lib/dbConnect";
import TestModel from "@/models/Test";
import mongoose from "mongoose";

export default async function handler(req, res) {
  await dbConnect();

  const { testId } = req.query;

  if (req.method === "GET") {
    // Validate testId
    if (!testId) {
      return res.status(400).json({ error: "Test ID is required" });
    }
    if (!mongoose.Types.ObjectId.isValid(testId)) {
      return res.status(400).json({ error: "Invalid Test ID" });
    }

    try {
      const test = await TestModel.findById(testId);
      if (!test) {
        return res.status(404).json({ error: "Test not found" });
      }
      res.status(200).json({ success: true, test });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch test", details: error.message });
    }
  } else {
    res.setHeader("Allow", ["GET"]);
    res.status(405).json({ error: `Method ${req.method} Not Allowed` });
  }
}
