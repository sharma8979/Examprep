import { useEffect, useState } from "react";
import { useRouter } from "next/router";

export default function StartTestPage() {
  const router = useRouter();
  const { testId } = router.query;
  const [test, setTest] = useState(null);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!testId) return;

    async function fetchTest() {
      try {
        const res = await fetch(`/api/tests/${testId}`);
        const data = await res.json();
        setTest(data.test);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }

    fetchTest();
  }, [testId]);

  const handleAnswerChange = (questionId, answer) => {
    setAnswers((prev) => ({ ...prev, [questionId]: answer }));
  };

  const handleSubmit = async () => {
    try {
      const res = await fetch(`/api/tests/${testId}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers }),
      });
      const data = await res.json();
      if (data.success) {
        setSubmitted(true);
      } else {
        alert("Submission failed");
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <p>Loading test...</p>;
  if (!test) return <p>Test not found</p>;
  if (submitted) return <p>✅ Test submitted successfully!</p>;

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#f3f4f6",
        display: "flex",
        justifyContent: "center",
        padding: "40px 20px",
      }}
    >
      <div
        style={{
          maxWidth: "700px",
          width: "100%",
          background: "#fff",
          borderRadius: "8px",
          boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
          padding: "20px",
        }}
      >
        <h1 style={{ fontSize: "24px", marginBottom: "20px" }}>
          {test.title}
        </h1>

        {test.questions.map((q, index) => (
          <div key={q._id} style={{ marginBottom: "25px" }}>
            <p style={{ fontWeight: "500", marginBottom: "8px" }}>
              {index + 1}. {q.text}
            </p>

            {q.options ? (
              q.options.map((option, i) => (
                <label key={i} style={{ display: "block", marginBottom: "5px" }}>
                  <input
                    type="radio"
                    name={q._id}
                    value={option}
                    checked={answers[q._id] === option}
                    onChange={() => handleAnswerChange(q._id, option)}
                    style={{ marginRight: "6px" }}
                  />
                  {option}
                </label>
              ))
            ) : (
              <textarea
                rows={3}
                placeholder="Write your answer..."
                style={{
                  width: "100%",
                  border: "1px solid #ccc",
                  borderRadius: "6px",
                  padding: "8px",
                }}
                onChange={(e) =>
                  handleAnswerChange(q._id, e.target.value)
                }
              />
            )}
          </div>
        ))}

        <button
          onClick={handleSubmit}
          style={{
            background: "#0070f3",
            color: "#fff",
            padding: "10px 20px",
            border: "none",
            borderRadius: "6px",
            cursor: "pointer",
          }}
        >
          Submit Test
        </button>
      </div>
    </div>
  );
}
