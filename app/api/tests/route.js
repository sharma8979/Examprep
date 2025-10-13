import dbConnect from "@/lib/dbConnect";
import TestModel from "@/models/Test";
import { NextResponse } from "next/server";

// Create a new test
export async function POST(request) {
  await dbConnect();
  try {
    const body = await request.json();
    const test = await TestModel.create(body);
    return NextResponse.json({ test }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}

// Get all tests (scheduledTime <= now)
export async function GET() {
  await dbConnect();
  try {
    const now = new Date();
    const tests = await TestModel.find({ scheduledTime: { $lte: now } }).sort({ scheduledTime: 1 });
    return NextResponse.json({ tests });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}

// Update a test (PUT/PATCH)
export async function PUT(request) {
  await dbConnect();
  try {
    const { testId, updatedTest } = await request.json();

    if (!testId || !updatedTest) {
      return NextResponse.json({ error: "Test ID and updated data required" }, { status: 400 });
    }

    // Transform questions to match schema
    if (updatedTest.questions) {
      updatedTest.questions = updatedTest.questions.map((q) => ({
        questionText: q.questionText,
        options: q.options.map((opt) => ({
          text: opt,
          isCorrect: opt === q.correctAnswer,
        })),
      }));
    }

    const test = await TestModel.findByIdAndUpdate(testId, updatedTest, { new: true });
    if (!test) return NextResponse.json({ error: "Test not found" }, { status: 404 });

    return NextResponse.json({ test });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// Delete a test
export async function DELETE(request) {
  await dbConnect();
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) return NextResponse.json({ error: "Test ID is required" }, { status: 400 });

    const deletedTest = await TestModel.findByIdAndDelete(id);
    if (!deletedTest) return NextResponse.json({ error: "Test not found" }, { status: 404 });

    return NextResponse.json({ message: "Test deleted successfully" });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}
