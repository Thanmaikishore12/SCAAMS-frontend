// src/pages/DashboardAdmin.js
import React, { useState } from "react";
import API from "../services/api";

function DashboardAdmin() {
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const isAdmin = user?.role === "admin";
  const adminName = user?.name || "Admin";

  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [type, setType] = useState("General"); // Academic / Attendance / Event / General
  const [scope, setScope] = useState("global"); // global | department | class

  const [department, setDepartment] = useState("CSE");
  const [year, setYear] = useState("");
  const [section, setSection] = useState("");

  const [posting, setPosting] = useState(false);
  const [status, setStatus] = useState("");

  const [showHistory, setShowHistory] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [myNotices, setMyNotices] = useState([]);

  if (!isAdmin) {
    return (
      <div style={styles.page}>
        <h1 style={styles.h1}>🛠️ Admin Dashboard</h1>
        <p style={{ color: "#b91c1c" }}>
          You are not logged in as <b>admin</b>. Please log out and log in with an admin account.
        </p>
      </div>
    );
  }

  const resetForm = () => {
    setTitle("");
    setMessage("");
    setType("General");
    // keep scope & targeting selections
  };

  const handlePost = async (e) => {
    e.preventDefault();
    setStatus("");
    if (!title.trim() || !message.trim()) {
      setStatus("❌ Title and message are required.");
      return;
    }
    if (scope === "department" && !department.trim()) {
      setStatus("❌ Provide department for department scope.");
      return;
    }
    if (scope === "class" && (!department.trim() || !year.toString().trim() || !section.trim())) {
      setStatus("❌ Provide department, year and section for class scope.");
      return;
    }

    const payload = {
      title: title.trim(),
      message: message.trim(),
      issuedBy: adminName,
      type,     // "Academic" | "Attendance" | "Event" | "General"
      scope,    // "global" | "department" | "class"
    };

    if (scope === "department") {
      payload.department = department.trim().toUpperCase();
    } else if (scope === "class") {
      payload.department = department.trim().toUpperCase();
      payload.year = String(year).trim();
      payload.section = section.trim().toUpperCase();
    }

    try {
      setPosting(true);
      const res = await API.post("/notices/create", payload);
      if (res.status >= 200 && res.status < 300) {
        setStatus("✅ Notice posted.");
        resetForm();
        if (showHistory) loadMyNotices(); // refresh list
      } else {
        setStatus(`❌ Unexpected status: ${res.status}`);
      }
    } catch (err) {
      console.error(err);
      const msg = err?.response?.data?.error || err?.message || "Failed to post notice.";
      setStatus(`❌ ${msg}`);
    } finally {
      setPosting(false);
    }
  };

  const loadMyNotices = async () => {
    setLoadingHistory(true);
    try {
      // NEW read endpoint (added in step 2 below)
      const { data } = await API.get(`/notices/issuer/${encodeURIComponent(adminName)}`);
      setMyNotices(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error(e);
      setMyNotices([]);
    } finally {
      setLoadingHistory(false);
    }
  };

  const deleteNotice = async (id) => {
    if (!window.confirm("Delete this notice?")) return;
    try {
      await API.delete(`/notices/${id}`);
      setMyNotices((prev) => prev.filter((n) => n._id !== id));
    } catch (e) {
      console.error(e);
      alert("Failed to delete notice.");
    }
  };

  return (
    <div style={styles.page}>
      <h1 style={styles.h1}>🛠️ Admin Dashboard</h1>
      <p style={{ marginTop: -4, color: "#555" }}>Welcome, <b>{adminName}</b></p>

      {/* POST NOTICE */}
      <section style={styles.section}>
        <h2 style={styles.h2}>📢 Post Notice</h2>
        <form onSubmit={handlePost} style={styles.form}>
          <label style={styles.label}>Title</label>
          <input style={styles.input} value={title} onChange={(e) => setTitle(e.target.value)} required />

          <label style={styles.label}>Message</label>
          <textarea style={{ ...styles.input, minHeight: 120, resize: "vertical" }}
                    value={message} onChange={(e) => setMessage(e.target.value)} required />

          <div style={styles.grid3}>
            <div>
              <label style={styles.label}>Type</label>
              <select style={styles.input} value={type} onChange={(e) => setType(e.target.value)}>
                <option>General</option>
                <option>Academic</option>
                <option>Attendance</option>
                <option>Event</option>
              </select>
            </div>

            <div>
              <label style={styles.label}>Scope</label>
              <select style={styles.input} value={scope} onChange={(e) => setScope(e.target.value)}>
                <option value="global">Global (everyone)</option>
                <option value="department">Department</option>
                <option value="class">Specific Class</option>
              </select>
            </div>

            <div>
              <label style={styles.label}>Department</label>
              <input style={styles.input} value={department} onChange={(e) => setDepartment(e.target.value)} placeholder="CSE" />
            </div>
          </div>

          {scope === "class" && (
            <div style={styles.grid3}>
              <div>
                <label style={styles.label}>Year</label>
                <input style={styles.input} value={year} onChange={(e) => setYear(e.target.value)} placeholder="2" />
              </div>
              <div>
                <label style={styles.label}>Section</label>
                <input style={styles.input} value={section} onChange={(e) => setSection(e.target.value)} placeholder="A/B/C" />
              </div>
              <div />
            </div>
          )}

          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button type="submit" style={styles.button} disabled={posting}>
              {posting ? "Posting..." : "Post Notice"}
            </button>
            <button
              type="button"
              style={{ ...styles.button, background: "#6b7280" }}
              onClick={() => { setShowHistory((v) => !v); if (!showHistory) loadMyNotices(); }}
            >
              {showHistory ? "Hide My Notices" : "Show My Notices"}
            </button>
          </div>

          {!!status && <p style={{ marginTop: 10, color: status.startsWith("✅") ? "green" : "red" }}>{status}</p>}
        </form>
      </section>

      {/* HISTORY */}
      {showHistory && (
        <section style={styles.section}>
          <h2 style={styles.h2}>🗂️ My Notices</h2>
          {loadingHistory ? (
            <p>Loading…</p>
          ) : myNotices.length === 0 ? (
            <p>No notices posted yet.</p>
          ) : (
            <div style={{ display: "grid", gap: 10 }}>
              {myNotices.map((n) => {
                const when = n.dateIssued || n.date || n.createdAt;
                return (
                  <div key={n._id} style={styles.card}>
                    <div style={{ fontWeight: 600 }}>{n.title}</div>
                    <div style={{ color: "#555", marginTop: 2 }}>{n.message}</div>
                    <div style={{ fontSize: 12, color: "#666", marginTop: 6 }}>
                      Scope: {n.scope || "global"}{" "}
                      {n.department ? `• ${n.department}` : ""}{n.year ? ` • Year ${n.year}` : ""}{n.section ? ` • Sec ${n.section}` : ""}
                      {when && <> • {new Date(when).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</>}
                    </div>
                    <div style={{ marginTop: 8 }}>
                      <button style={{ ...styles.button, background: "#dc2626" }} onClick={() => deleteNotice(n._id)}>Delete</button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}
    </div>
  );
}

const styles = {
  page: { padding: 24, fontFamily: "'Poppins', sans-serif", background: "#f4f6f9", minHeight: "100vh" },
  h1: { margin: 0, color: "#0f766e" },
  h2: { margin: "18px 0 10px", color: "#333" },
  section: { background: "#fff", padding: 16, borderRadius: 10, boxShadow: "0 2px 8px rgba(0,0,0,0.08)", marginTop: 16 },
  form: { display: "flex", flexDirection: "column", gap: 8 },
  label: { fontWeight: 600, marginTop: 4 },
  input: { padding: 10, borderRadius: 6, border: "1px solid #ccc", background: "#fff" },
  grid3: { display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 },
  button: { marginTop: 6, padding: "10px 14px", background: "#007bff", color: "#fff", border: 0, borderRadius: 6, cursor: "pointer" },
  card: { background: "#fff", padding: 12, borderRadius: 8, boxShadow: "0 1px 5px rgba(0,0,0,0.06)" },
};

export default DashboardAdmin;
