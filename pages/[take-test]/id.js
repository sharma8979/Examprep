import { useState, useEffect } from "react";
import { useRouter } from "next/router";

export default function TestPage() {
  const router = useRouter();
  const { id: testId } = router.query;

  const [test, setTest] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(null);
  const [submissionId, setSubmissionId] = useState(null);

  // Fetch test and create submission on page load
  useEffect(() => {
    if (!testId) return;

    const fetchTestAndCreateSubmission = async () => {
      try {
        // Fetch test details
        const resTest = await fetch(`/api/tests?id=${testId}`);
        const dataTest = await resTest.json();
        if (!resTest.ok) {
          setMessage("Error: " + dataTest.error);
          return;
        }
        setTest(dataTest.test);
        setAnswers(Array(dataTest.test.questions.length).fill(null));

        // Check if a submission already exists in localStorage
        let localSubId = localStorage.getItem(`submission_${testId}`);
        if (!localSubId) {
          // Create a new submission
          const resSub = await fetch("/api/submissions", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ testId, userId: JSON.parse(localStorage.getItem("user"))._id }),
          });
          const dataSub = await resSub.json();
          if (resSub.ok) {
            localSubId = dataSub.submission._id;
            localStorage.setItem(`submission_${testId}`, localSubId);
          } else {
            setMessage("Error creating submission: " + dataSub.error);
          }
        }
        setSubmissionId(localSubId);
      } catch (err) {
        setMessage("Request failed: " + err.message);
      }
    };

    fetchTestAndCreateSubmission();
  }, [testId]);

  const handleSelect = (qIndex, option) => {
    const newAnswers = [...answers];
    newAnswers[qIndex] = option;
    setAnswers(newAnswers);
  };

  const handleSubmit = async () => {
    if (!submissionId) {
      setMessage("Submission ID not found");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/submissions", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ submissionId, answers }),
      });
      const data = await res.json();
      if (res.ok) {
        setScore(data.submission.score);
        setSubmitted(true);
        setMessage("Test submitted successfully!");
      } else {
        setMessage("Error: " + data.error);
      }
    } catch (err) {
      setMessage("Request failed: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!test) return <p>Loading test...</p>;

  return (
    <div
      style={{
        maxWidth: "600px",
        margin: "40px auto",
        padding: "20px",
        border: "1px solid #ddd",
        borderRadius: "8px",
        background: "#fff",
      }}
    >
      <h1 style={{ textAlign: "center", marginBottom: "20px" }}>{test.title}</h1>
      <p>{test.description}</p>

      {test.questions.map((q, index) => (
        <div key={index} style={{ marginBottom: "20px" }}>
          <p>
            <strong>Q{index + 1}:</strong> {q.questionText}
          </p>
          {q.options.map((opt, i) => (
            <label key={i} style={{ display: "block", marginBottom: "5px" }}>
              <input
                type="radio"
                name={`question-${index}`}
                value={opt.text}
                checked={answers[index] === opt.text}
                onChange={() => handleSelect(index, opt.text)}
                disabled={submitted}
              />{" "}
              {opt.text}
            </label>
          ))}
        </div>
      ))}

      {!submitted && (
        <button
          onClick={handleSubmit}
          disabled={loading}
          style={{
            padding: "10px 20px",
            background: "#0070f3",
            color: "#fff",
            border: "none",
            borderRadius: "4px",
            cursor: loading ? "not-allowed" : "pointer",
          }}
        >
          {loading ? "Submitting..." : "Submit Test"}
        </button>
      )}

      {submitted && score !== null && (
        <p style={{ marginTop: "20px", fontWeight: "bold" }}>Your Score: {score}</p>
      )}

      {message && <p style={{ marginTop: "15px", color: "green" }}>{message}</p>}
    </div>
  );
}
