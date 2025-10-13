import { useEffect, useState } from "react";
import { useRouter } from "next/router";

export default function EditorDashboard() {
  const router = useRouter();
  const [tests, setTests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function fetchTests() {
      try {
        const res = await fetch("/api/tests");
        const data = await res.json();
        if (res.ok) {
          setTests(data.tests || []);
        } else {
          setMessage("Error: " + data.error);
        }
      } catch (err) {
        setMessage("Request failed: " + err.message);
      } finally {
        setLoading(false);
      }
    }
    fetchTests();
  }, []);

  const handleEditQuestions = (id) => {
    router.push(`/editor/edit-questions/${id}`);
  };

  if (loading) return <p style={{ textAlign: "center", marginTop: "40px" }}>Loading tests...</p>;

  return (
    <div style={{ maxWidth: "900px", margin: "40px auto", padding: "20px", border: "1px solid #ddd", borderRadius: "8px", background: "#fff" }}>
      <h1 style={{ textAlign: "center", marginBottom: "20px" }}>Editor Dashboard</h1>
      {message && <p style={{ textAlign: "center", marginBottom: "15px" }}>{message}</p>}

      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr style={{ background: "#0070f3", color: "#fff" }}>
            <th style={{ padding: "10px", border: "1px solid #ccc" }}>Title</th>
            <th style={{ padding: "10px", border: "1px solid #ccc" }}>Scheduled Time</th>
            <th style={{ padding: "10px", border: "1px solid #ccc" }}>Duration</th>
            <th style={{ padding: "10px", border: "1px solid #ccc" }}>Questions</th>
            <th style={{ padding: "10px", border: "1px solid #ccc" }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {tests.map((test) => (
            <tr key={test._id}>
              <td style={{ padding: "10px", border: "1px solid #ccc" }}>{test.title}</td>
              <td style={{ padding: "10px", border: "1px solid #ccc" }}>{new Date(test.scheduledTime).toLocaleString()}</td>
              <td style={{ padding: "10px", border: "1px solid #ccc" }}>{test.duration}</td>
              <td style={{ padding: "10px", border: "1px solid #ccc" }}>{test.questions?.length || 0}</td>
              <td style={{ padding: "10px", border: "1px solid #ccc" }}>
                <button
                  onClick={() => handleEditQuestions(test._id)}
                  style={{ padding: "6px 10px", background: "#ffc107", border: "none", borderRadius: "4px", cursor: "pointer" }}
                >
                  Edit Questions
                </button>
              </td>
            </tr>
          ))}
          {tests.length ===    0 && (
            <tr>  
                
              <td colSpan={5} style={{ textAlign: "center", padding: "15px" }}>
                No tests available.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
