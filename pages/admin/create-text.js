import { useState } from "react";
import { useRouter } from "next/router";

export default function CreateTestPage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [scheduledTime, setScheduledTime] = useState("");
  const [duration, setDuration] = useState(30); // default 30 min
  const [questions, setQuestions] = useState([]);
  const [message, setMessage] = useState("");

  const addQuestion = () => {
    setQuestions([...questions, { questionText: "", options: ["", "", "", ""], correctAnswer: "" }]);
  };

  const handleQuestionChange = (index, field, value) => {
    const newQuestions = [...questions];
    newQuestions[index][field] = value;
    setQuestions(newQuestions);
  };

  const handleOptionChange = (qIndex, oIndex, value) => {
    const newQuestions = [...questions];
    newQuestions[qIndex].options[oIndex] = value;
    setQuestions(newQuestions);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      const res = await fetch("/api/tests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description, scheduledTime, duration, questions }),
      });

      const data = await res.json();
      if (res.ok) {
        setMessage("✅ Test created successfully!");
        setTimeout(() => router.push("/admin"), 1000);
      } else {
        setMessage("❌ " + (data.error || "Failed to create test"));
      }
    } catch (err) {
      setMessage("⚠️ Request failed: " + err.message);
    }
  };

  return (
    <div style={{ maxWidth: "700px", margin: "40px auto", padding: "20px", border: "1px solid #ddd", borderRadius: "8px", background: "#fff" }}>
      <h1 style={{ textAlign: "center", marginBottom: "20px" }}>Create Test</h1>
      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: "10px" }}>
          <label>Title:</label>
          <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} required style={{ width: "100%", padding: "8px", marginTop: "4px", borderRadius: "4px", border: "1px solid #ccc" }} />
        </div>
        <div style={{ marginBottom: "10px" }}>
          <label>Description:</label>
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} style={{ width: "100%", padding: "8px", marginTop: "4px", borderRadius: "4px", border: "1px solid #ccc" }} />
        </div>
        <div style={{ marginBottom: "10px" }}>
          <label>Scheduled Time:</label>
          <input type="datetime-local" value={scheduledTime} onChange={(e) => setScheduledTime(e.target.value)} required style={{ width: "100%", padding: "8px", marginTop: "4px", borderRadius: "4px", border: "1px solid #ccc" }} />
        </div>
        <div style={{ marginBottom: "10px" }}>
          <label>Duration (minutes):</label>
          <input type="number" value={duration} onChange={(e) => setDuration(e.target.value)} required style={{ width: "100%", padding: "8px", marginTop: "4px", borderRadius: "4px", border: "1px solid #ccc" }} />
        </div>

        <h3>Questions:</h3>
        {questions.map((q, qIndex) => (
          <div key={qIndex} style={{ border: "1px solid #ccc", padding: "10px", marginBottom: "10px", borderRadius: "6px" }}>
            <input
              type="text"
              placeholder={`Question ${qIndex + 1}`}
              value={q.questionText}
              onChange={(e) => handleQuestionChange(qIndex, "questionText", e.target.value)}
              required
              style={{ width: "100%", padding: "6px", marginBottom: "6px", borderRadius: "4px", border: "1px solid #ccc" }}
            />
            {q.options.map((opt, oIndex) => (
              <input
                key={oIndex}
                type="text"
                placeholder={`Option ${oIndex + 1}`}
                value={opt}
                onChange={(e) => handleOptionChange(qIndex, oIndex, e.target.value)}
                required
                style={{ width: "48%", marginRight: "2%", padding: "6px", marginBottom: "6px", borderRadius: "4px", border: "1px solid #ccc" }}
              />
            ))}
            <input
              type="text"
              placeholder="Correct Answer"
              value={q.correctAnswer}
              onChange={(e) => handleQuestionChange(qIndex, "correctAnswer", e.target.value)}
              required
              style={{ width: "100%", padding: "6px", marginTop: "4px", borderRadius: "4px", border: "1px solid #ccc" }}
            />
          </div>
        ))}
        <button type="button" onClick={addQuestion} style={{ padding: "8px 16px", background: "#0070f3", color: "#fff", border: "none", borderRadius: "4px", marginBottom: "10px", cursor: "pointer" }}>
          + Add Question
        </button>

        <button type="submit" style={{ width: "100%", padding: "10px", background: "#28a745", color: "#fff", border: "none", borderRadius: "4px", cursor: "pointer" }}>
          Create Test
        </button>
      </form>

      {message && <p style={{ marginTop: "15px", textAlign: "center" }}>{message}</p>}
    </div>
  );
}
