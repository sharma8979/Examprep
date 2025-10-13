import { useEffect, useState } from "react";
import { useRouter } from "next/router";

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [tests, setTests] = useState([]);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (!storedUser) {
      router.push("/login");
    } else {
      setUser(JSON.parse(storedUser));
    }

    // Fetch all available tests
    fetch("/api/tests")
      .then((res) => res.json())
      .then((data) => {
        setTests(data.tests || []);
      })
      .catch(() => alert("Failed to load tests"));
  }, []);

  const handleStartTest = async (testId) => {
    try {
      const res = await fetch("/api/submissions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userId: user._id,
          testId,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        alert(data.error || "Error creating submission");
        return;
      }

      const submissionId = data.submission?._id;
      if (submissionId) {
        router.push(`/dashboard/start-test/${submissionId}`);
      } else {
        alert("Something went wrong — submission not created");
      }
    } catch (error) {
      alert("Failed to start test: " + error.message);
    }
  };

  if (!user) return null;

  return (
    <div
      style={{
        maxWidth: "700px",
        margin: "50px auto",
        padding: "20px",
        border: "1px solid #ddd",
        borderRadius: "10px",
        background: "#fff",
        boxShadow: "0px 4px 8px rgba(0,0,0,0.1)",
      }}
    >
      <h1 style={{ textAlign: "center", marginBottom: "20px" }}>
        Welcome, {user.username}
      </h1>
      <h3>Available Tests</h3>
      <ul>
        {tests.length > 0 ? (
          tests.map((test) => (
            <li
              key={test._id}
              style={{
                marginBottom: "10px",
                padding: "10px",
                border: "1px solid #eee",
                borderRadius: "8px",
              }}
            >
              <strong>{test.title}</strong>
              <p>{test.description}</p>
              <button
                onClick={() => handleStartTest(test._id)}
                style={{
                  background: "#0070f3",
                  color: "#fff",
                  border: "none",
                  padding: "8px 12px",
                  borderRadius: "4px",
                  cursor: "pointer",
                }}
              >
                Start Test
              </button>
            </li>
          ))
        ) : (
          <p>No tests available yet.</p>
        )}
      </ul>
    </div>
  );
}
