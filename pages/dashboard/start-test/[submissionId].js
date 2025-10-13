import { useEffect, useState } from "react";
import { useRouter } from "next/router";

export default function StartTestPage() {
  const router = useRouter();
  const { submissionId } = router.query;
  const [submission, setSubmission] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitted, setSubmitted] = useState(false);

  // Fetch submission details (with test)
  useEffect(() => {
    if (!submissionId) return;

    const fetchSubmission = async () => {
      try {
        const res = await fetch(`/api/submissions?submissionId=${submissionId}`);
        const data = await res.json();
        if (res.ok) {
          setSubmission(data.submission);
          setAnswers(new Array(data.submission.testId.questions.length).fill(""));
        } else {
          alert(data.error || "Failed to load submission");
        }
      } catch (err) {
        alert("Error loading test: " + err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchSubmission();
  }, [submissionId]);

  const handleOptionSelect = (qIndex, option) => {
    const newAnswers = [...answers];
    newAnswers[qIndex] = option;
    setAnswers(newAnswers);
  };

  const handleSubmit = async () => {
    if (!confirm("Are you sure you want to submit?")) return;

    try {
      const res = await fetch("/api/submissions", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ submissionId, answers }),
      });

      const data = await res.json();
      if (res.ok) {
        alert("✅ Test submitted successfully!");
        setSubmitted(true);
        router.push(`/dashboard/result/${submissionId}`);
      } else {
        alert(data.error || "Error submitting test");
      }
    } catch (err) {
      alert("Failed to submit: " + err.message);
    }
  };

  if (loading) return <p style={{ textAlign: "center" }}>Loading test...</p>;
  if (!submission) return <p style={{ textAlign: "center" }}>No test found.</p>;
  if (submitted) return <p style={{ textAlign: "center" }}>Submitting...</p>;

  const { testId } = submission;

  return (
    <div
      style={{
        maxWidth: "700px",
        margin: "40px auto",
        padding: "20px",
        border: "1px solid #ddd",
        borderRadius: "10px",
        background: "#fff",
        boxShadow: "0 4px 8px rgba(0,0,0,0.1)",
      }}
    >
      <h1 style={{ textAlign: "center" }}>{testId.title}</h1>
      <p style={{ textAlign: "center", color: "#666" }}>{testId.description}</p>

      {testId.questions.map((q, qIndex) => (
        <div
          key={qIndex}
          style={{
            marginTop: "20px",
            padding: "15px",
            border: "1px solid #eee",
            borderRadius: "8px",
          }}
        >
          <p>
            <strong>Q{qIndex + 1}. {q.questionText}</strong>
          </p>
          {q.options.map((opt, oIndex) => (
            <div key={oIndex}>
              <label>
                <input
                  type="radio"
                  name={`question-${qIndex}`}
                  value={opt.text}
                  checked={answers[qIndex] === opt.text}
                  onChange={() => handleOptionSelect(qIndex, opt.text)}
                />
                {" "}{opt.text}
              </label>
            </div>
          ))}
        </div>
      ))}

      <button
        onClick={handleSubmit}
        style={{
          marginTop: "30px",
          width: "100%",
          padding: "10px",
          background: "#0070f3",
          color: "#fff",
          border: "none",
          borderRadius: "6px",
          cursor: "pointer",
          fontSize: "16px",
        }}
      >
        Submit Test
      </button>
    </div>
  );
}
