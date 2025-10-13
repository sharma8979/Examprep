import { useEffect, useState } from "react";
import { useRouter } from "next/router";

export default function EditorDashboard() {
  const router = useRouter();
  const [tests, setTests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [editingTest, setEditingTest] = useState(null);
  const [updatedTest, setUpdatedTest] = useState({ title: "", description: "", scheduledTime: "", duration: 30 });

  const user = typeof window !== "undefined" ? JSON.parse(localStorage.getItem("user")) : null;

  useEffect(() => {
    if (!user || !["editor", "admin"].includes(user.role)) {
      router.push("/login");
      return;
    }
    fetchTests();
  }, [user]);

  const fetchTests = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/tests");
      const data = await res.json();
      if (res.ok) setTests(data.tests);
      else setMessage("Error fetching tests: " + data.error);
    } catch (err) {
      setMessage("Request failed: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleEditClick = (test) => {
    setEditingTest(test._id);
    setUpdatedTest({
      title: test.title,
      description: test.description,
      scheduledTime: test.scheduledTime.slice(0,16), // format for datetime-local input
      duration: test.duration,
    });
  };

  const handleUpdateTest = async (e) => {
    e.preventDefault();
    if (!editingTest) return;

    try {
      const res = await fetch("/api/tests", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ testId: editingTest, updatedTest }),
      });
      const data = await res.json();
      if (res.ok) {
        setMessage("Test updated successfully!");
        setEditingTest(null);
        fetchTests();
      } else {
        setMessage("Error: " + data.error);
      }
    } catch (err) {
      setMessage("Request failed: " + err.message);
    }
  };

  return (
    <div
      style={{
        maxWidth: "900px",
        margin: "40px auto",
        padding: "20px",
        border: "1px solid #ddd",
        borderRadius: "8px",
        background: "#fff",
      }}
    >
      <h1 style={{ textAlign: "center", marginBottom: "20px" }}>
        Editor Dashboard - {user?.username}
      </h1>

      {loading ? (
        <p>Loading tests...</p>
      ) : tests.length === 0 ? (
        <p>No tests found.</p>
      ) : (
        <div>
          {tests.map((test) => (
            <div
              key={test._id}
              style={{
                padding: "10px",
                marginBottom: "10px",
                border: "1px solid #ccc",
                borderRadius: "6px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              {editingTest === test._id ? (
                <form onSubmit={handleUpdateTest} style={{ width: "100%" }}>
                  <input
                    type="text"
                    value={updatedTest.title}
                    onChange={(e) => setUpdatedTest({ ...updatedTest, title: e.target.value })}
                    required
                    style={{ width: "100%", marginBottom: "5px", padding: "6px", borderRadius: "4px" }}
                  />
                  <input
                    type="text"
                    value={updatedTest.description}
                    onChange={(e) => setUpdatedTest({ ...updatedTest, description: e.target.value })}
                    style={{ width: "100%", marginBottom: "5px", padding: "6px", borderRadius: "4px" }}
                  />
                  <input
                    type="datetime-local"
                    value={updatedTest.scheduledTime}
                    onChange={(e) => setUpdatedTest({ ...updatedTest, scheduledTime: e.target.value })}
                    required
                    style={{ width: "100%", marginBottom: "5px", padding: "6px", borderRadius: "4px" }}
                  />
                  <input
                    type="number"
                    value={updatedTest.duration}
                    onChange={(e) => setUpdatedTest({ ...updatedTest, duration: e.target.value })}
                    required
                    style={{ width: "100%", marginBottom: "5px", padding: "6px", borderRadius: "4px" }}
                  />
                  <button
                    type="submit"
                    style={{
                      padding: "6px 12px",
                      background: "#0070f3",
                      color: "#fff",
                      border: "none",
                      borderRadius: "4px",
                      cursor: "pointer",
                      marginRight: "5px",
                    }}
                  >
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingTest(null)}
                    style={{
                      padding: "6px 12px",
                      background: "gray",
                      color: "#fff",
                      border: "none",
                      borderRadius: "4px",
                      cursor: "pointer",
                    }}
                  >
                    Cancel
                  </button>
                </form>
              ) : (
                <>
                  <div>
                    <strong>{test.title}</strong> - {test.description}
                    <br />
                    Scheduled: {new Date(test.scheduledTime).toLocaleString()} | Duration: {test.duration} mins
                  </div>
                  <div>
                    <button
                      onClick={() => handleEditClick(test)}
                      style={{
                        padding: "6px 12px",
                        background: "#0070f3",
                        color: "#fff",
                        border: "none",
                        borderRadius: "4px",
                        cursor: "pointer",
                      }}
                    >
                      Edit
                    </button>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      )}

      {message && <p style={{ marginTop: "15px", color: "red" }}>{message}</p>}
    </div>
  );
}
