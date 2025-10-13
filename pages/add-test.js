import { useEffect, useState } from "react";
import { useRouter } from "next/router";

export default function AddTest() {
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);
  const [loading, setLoading] = useState(true);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [scheduledTime, setScheduledTime] = useState("");
  const [duration, setDuration] = useState("");
  const [questions, setQuestions] = useState([
    { questionText: "", options: ["", "", "", ""], correctAnswer: "" },
  ]);

  useEffect(() => {
    // Check user role from localStorage
    const storedUser = localStorage.getItem("user");
    if (!storedUser) {
      alert("You must log in first!");
      router.push("/login");
      return;
    }

    const user = JSON.parse(storedUser);
    if (user.role === "admin" || user.role === "editor") {
      setAuthorized(true);
    } else {
      alert("Access Denied: Only Admin or Editor can create tests.");
      router.push("/dashboard");
    }

    setLoading(false);
  }, [router]);

  const handleAddQuestion = () => {
    setQuestions([
      ...questions,
      { questionText: "", options: ["", "", "", ""], correctAnswer: "" },
    ]);
  };

  const handleQuestionChange = (index, key, value) => {
    const newQuestions = [...questions];
    newQuestions[index][key] = value;
    setQuestions(newQuestions);
  };

  const handleOptionChange = (qIndex, optIndex, value) => {
    const newQuestions = [...questions];
    newQuestions[qIndex].options[optIndex] = value;
    setQuestions(newQuestions);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const user = JSON.parse(localStorage.getItem("user"));
      const res = await fetch("/api/tests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          scheduledTime,
          duration,
          questions,
          createdBy: user._id,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      alert("✅ Test created successfully!");
      router.push("/dashboard");
    } catch (err) {
      alert("❌ " + err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <p>Checking access...</p>;
  if (!authorized) return null;

  return (
    <div style={{ maxWidth: "800px", margin: "40px auto" }}>
      <h1>Create New Test</h1>
      <form onSubmit={handleSubmit}>
        <label>Title</label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          style={{ display: "block", width: "100%", marginBottom: "10px" }}
        />

        <label>Description</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          style={{ display: "block", width: "100%", marginBottom: "10px" }}
        />

        <label>Scheduled Time</label>
        <input
          type="datetime-local"
          value={scheduledTime}
          onChange={(e) => setScheduledTime(e.target.value)}
          required
          style={{ display: "block", marginBottom: "10px" }}
        />

        <label>Duration (minutes)</label>
        <input
          type="number"
          value={duration}
          onChange={(e) => setDuration(e.target.value)}
          required
          style={{ display: "block", marginBottom: "20px" }}
        />

        <h3>Questions</h3>
        {questions.map((q, qIndex) => (
          <div
            key={qIndex}
            style={{
              border: "1px solid #ccc",
              borderRadius: "8px",
              padding: "15px",
              marginBottom: "20px",
            }}
          >
            <label>Question {qIndex + 1}</label>
            <input
              type="text"
              value={q.questionText}
              onChange={(e) =>
                handleQuestionChange(qIndex, "questionText", e.target.value)
              }
              required
              style={{ display: "block", width: "100%", marginBottom: "10px" }}
            />

            {q.options.map((opt, optIndex) => (
              <div key={optIndex}>
                <label>Option {optIndex + 1}</label>
                <input
                  type="text"
                  value={opt}
                  onChange={(e) =>
                    handleOptionChange(qIndex, optIndex, e.target.value)
                  }
                  required
                  style={{
                    display: "block",
                    width: "100%",
                    marginBottom: "5px",
                  }}
                />
              </div>
            ))}

            <label>Correct Answer</label>
            <select
              value={q.correctAnswer}
              onChange={(e) =>
                handleQuestionChange(qIndex, "correctAnswer", e.target.value)
              }
              required
              style={{ display: "block", marginBottom: "10px" }}
            >
              <option value="">Select Correct Option</option>
              {q.options.map((opt, i) => (
                <option key={i} value={opt}>
                  {opt || `Option ${i + 1}`}
                </option>
              ))}
            </select>
          </div>
        ))}

        <button
          type="button"
          onClick={handleAddQuestion}
          style={{
            background: "#28a745",
            color: "white",
            padding: "8px 15px",
            border: "none",
            borderRadius: "5px",
            marginBottom: "20px",
          }}
        >
          ➕ Add Another Question
        </button>

        <button
          type="submit"
          disabled={loading}
          style={{
            background: "#0070f3",
            color: "white",
            padding: "10px 20px",
            border: "none",
            borderRadius: "5px",
          }}
        >
          {loading ? "Creating..." : "Create Test"}
        </button>
      </form>
    </div>
  );
}
