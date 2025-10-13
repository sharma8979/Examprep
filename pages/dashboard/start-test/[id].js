import { useEffect, useState } from "react";
import { useRouter } from "next/router";

export default function StartTestPage() {
  const router = useRouter();
  const { id } = router.query; // testId from URL
  const [test, setTest] = useState(null);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  // Fetch test data
  useEffect(() => {
    if (!id) return;
    fetch(`/api/tests?id=${id}`)
      .then(res => res.json())
      .then(data => setTest(data.test))
      .catch(err => console.error(err));
  }, [id]);

  const handleAnswerChange = (qIndex, value) => {
    setAnswers(prev => ({ ...prev, [qIndex]: value }));
  };

  const handleSubmit = async () => {
    setLoading(true);
    setMessage("");
    try {
      const res = await fetch("/api/submissions", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          submissionId: test.submissionId, // or create submission first
          answers,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setMessage(`✅ Test submitted! Your score: ${data.submission.score}`);
      } else {
        setMessage(`❌ ${data.error}`);
      }
    } catch (err) {
      setMessage("⚠️ Submission failed: " + err.message);
    }
    setLoading(false);
  };

  if (!test) return <p>Loading test...</p>;

  return (
    <div style={{ maxWidth: "600px", margin: "auto", padding: "20px" }}>
      <h1>{test.title}</h1>
      <p>{test.description}</p>
      {test.questions.map((q, index) => (
        <div key={index} style={{ marginBottom: "15px" }}>
          <p>{index + 1}. {q.questionText}</p>
          {q.options.map((opt, i) => (
            <label key={i} style={{ display: "block" }}>
              <input
                type="radio"
                name={`q-${index}`}
                value={opt.text}
                checked={answers[index] === opt.text}
                onChange={() => handleAnswerChange(index, opt.text)}
              />
              {opt.text}
            </label>
          ))}
        </div>
      ))}
      <button onClick={handleSubmit} disabled={loading}>
        {loading ? "Submitting..." : "Submit Test"}
      </button>
      {message && <p>{message}</p>}
    </div>
  );
}
