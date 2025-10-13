import dbConnect from "@/lib/dbConnect";
import Submission from "@/model/Submission";
import Test from "@/model/Test";
import { NextResponse } from "next/server";

// 1️⃣ Create a submission when the test starts
export async function POST(request) {
  await dbConnect();

  try {
    const { userId, testId } = await request.json();

    // Check if test exists
    const test = await Test.findById(testId);
    if (!test) {
      return NextResponse.json({ error: "Test not found" }, { status: 404 });
    }

    // Check if submission already exists
    let submission = await Submission.findOne({ userId, testId });
    if (submission) {
      return NextResponse.json({ message: "Submission already exists", submission });
    }

    // Create new submission
    submission = await Submission.create({
      userId,
      testId,
      answers: Array(test.questions.length).fill(""),
      isSubmitted: false,
    });

    return NextResponse.json({ message: "Submission created", submission }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// 2️⃣ Update submission when user submits answers
export async function PATCH(request) {
  await dbConnect();

  try {
    const { submissionId, answers } = await request.json();

    const submission = await Submission.findById(submissionId);
    if (!submission) {
      return NextResponse.json({ error: "Submission not found" }, { status: 404 });
    }

    submission.answers = answers;
    submission.isSubmitted = true;
    await submission.save();

    return NextResponse.json({ message: "Submission updated successfully", submission });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// 3️⃣ (Optional) Get all submissions for a user
export async function GET(request) {
  await dbConnect();

  const { searchParams } = new URL(request.url);
  const userId = searchParams.get("userId");

  if (!userId) {
    return NextResponse.json({ error: "Missing userId" }, { status: 400 });
  }

  const submissions = await Submission.find({ userId }).populate("testId", "title");
  return NextResponse.json({ submissions });
}
