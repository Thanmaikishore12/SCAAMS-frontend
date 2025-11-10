import React, { useEffect, useState } from "react";
import API from "../services/api";

function DashboardStudent() {
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const isStudent = user?.role === "student";
  const regNo = isStudent ? user?.regNo : null;

  const [timetable, setTimetable] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [notices, setNotices] = useState([]);
  const [resources, setResources] = useState([]);
  const [todayAbsences, setTodayAbsences] = useState([]);
  const [absenceHistory, setAbsenceHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchErrors, setFetchErrors] = useState([]);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setFetchErrors([]);

      if (!isStudent || !regNo) {
        setLoading(false);
        return;
      }

      const calls = [
        ["timetable", API.get(`/timetable/${regNo}`)],
        ["assignments", API.get(`/assignments/${regNo}`)],
        ["notices", API.get(`/notices/${regNo}`)],
        ["resources", API.get(`/resources/student/${regNo}`)],
        ["todayAbs", API.get(`/attendance/student/${regNo}/today-absences`)],
        ["absHist", API.get(`/attendance/student/${regNo}/history-absences`)],
      ];

      const results = await Promise.allSettled(calls.map(([, p]) => p));

      results.forEach((res, idx) => {
        const key = calls[idx][0];
        if (res.status === "fulfilled") {
          const data = Array.isArray(res.value.data) ? res.value.data : [];
          if (key === "timetable") setTimetable(data);
          if (key === "assignments") setAssignments(data);
          if (key === "notices") setNotices(data);
          if (key === "resources") setResources(data);
          if (key === "todayAbs") setTodayAbsences(data);
          if (key === "absHist") setAbsenceHistory(data);
        } else {
          setFetchErrors((prev) => [...prev, `${key}: ${res.reason?.response?.status || ""}`]);
        }
      });

      setLoading(false);
    };

    load();
  }, [isStudent, regNo]);

  if (!isStudent) {
    return (
      <div style={styles.container}>
        <h1 style={styles.heading}>🎓 Student Dashboard</h1>
        <p style={{ color: "#b91c1c" }}>
          You’re not logged in as a <b>student</b>. Please log out and log in with a student account.
        </p>
      </div>
    );
  }

  if (loading) {
    return <h3 style={{ textAlign: "center", marginTop: 100 }}>Loading your data…</h3>;
  }

  return (
    <div style={styles.container}>
      <h1 style={styles.heading}>🎓 Student Dashboard</h1>
      <p><b>Reg. No:</b> {regNo}</p>

      {/* tiny debug line so you can verify counts at a glance */}
      <p style={{ color: "#6b7280", fontSize: 12 }}>
        debug: tt={timetable.length} asg={assignments.length} nts={notices.length} res={resources.length} todayAbs={todayAbsences.length} histAbs={absenceHistory.length}
        {fetchErrors.length ? ` | errors: ${fetchErrors.join(", ")}` : ""}
      </p>

      {/* Timetable */}
      <Section title="🕒 Today’s Timetable">
        {timetable.length ? (
          timetable.map((entry, i) => (
            <Card key={i}>
              <b>Subject:</b> {entry.subject} <br />
              <b>Faculty:</b> {entry.facultyName} <br />
              <b>Room:</b> {entry.room} <br />
              <b>Time:</b> {entry.startTime} - {entry.endTime}
            </Card>
          ))
        ) : (
          <p>No timetable found.</p>
        )}
      </Section>

      {/* Assignments */}
      <Section title="📚 Assignments">
        {assignments.length ? (
          assignments.map((a, i) => (
            <Card key={i}>
              <b>Title:</b> {a.title} <br />
              <b>Subject:</b> {a.subject} <br />
              <b>Faculty:</b> {a.facultyName} <br />
              <b>Due Date:</b>{" "}
              {a.dueDate
                ? new Date(a.dueDate).toLocaleDateString("en-IN", { dateStyle: "medium" })
                : "No due date"}
            </Card>
          ))
        ) : (
          <p>No assignments found.</p>
        )}
      </Section>

      {/* Notes / Study Material */}
      <Section title="📄 Notes / Study Material">
        {resources.length ? (
          resources.map((r, i) => (
            <Card key={i}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <b>{r.title}</b> — <span style={{ color: "#555" }}>{r.subject}</span>
                  <div style={{ fontSize: 13, color: "#666", marginTop: 4 }}>
                    {r.department}-{r.year}-{r.section}
                    {r.createdAt && (
                      <>
                        {" • "}
                        {new Date(r.createdAt).toLocaleString("en-IN", {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                      </>
                    )}
                  </div>
                </div>
                {r.fileUrl ? (
                  <a href={r.fileUrl} target="_blank" rel="noreferrer" style={styles.downloadBtn}>
                    Download
                  </a>
                ) : (
                  <span style={{ color: "#b91c1c", fontSize: 12 }}>File missing</span>
                )}
              </div>
              {r.description && <p style={{ marginTop: 8 }}>{r.description}</p>}
            </Card>
          ))
        ) : (
          <p>No notes uploaded yet.</p>
        )}
      </Section>

      {/* Notices */}
      <Section title="📢 Notices">
        {notices.length ? (
          notices.map((n, i) => (
            <Card key={i}>
              <b>From:</b> {n.issuedBy || n.facultyName || "Admin"} <br />
              <b>Title:</b> {n.title} <br />
              {n.message && <p>{n.message}</p>}
              <i>
                {(n.dateIssued || n.date || n.createdAt)
                  ? new Date(n.dateIssued || n.date || n.createdAt).toLocaleString("en-IN", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })
                  : "Date not available"}
              </i>
            </Card>
          ))
        ) : (
          <p>No new notices.</p>
        )}
      </Section>

      {/* Today's Absences */}
      <Section title="🚨 Today’s Absences">
        {todayAbsences.length ? (
          todayAbsences.map((s, i) => (
            <Card key={i}>
              <b>Subject:</b> {s.subject} <br />
              <b>Faculty:</b> {s.facultyName} <br />
              <b>Class:</b> {s.department}-{s.year}-{s.section} <br />
              <b>Period:</b> {s.period} <br />
              <b>Date:</b> {s.date}
            </Card>
          ))
        ) : (
          <p>No absences recorded today. 🎉</p>
        )}
      </Section>

      {/* Absence History */}
      <Section title="📘 Absence History">
        {absenceHistory.length ? (
          absenceHistory.map((s, i) => (
            <Card key={i}>
              <b>Subject:</b> {s.subject} <br />
              <b>Faculty:</b> {s.facultyName} <br />
              <b>Class:</b> {s.department}-{s.year}-{s.section} <br />
              <b>Period:</b> {s.period} <br />
              <b>Date:</b>{" "}
              {s.date
                ? new Date(s.date).toLocaleDateString("en-IN", { dateStyle: "medium" })
                : "—"}
            </Card>
          ))
        ) : (
          <p>No past absences.</p>
        )}
      </Section>
    </div>
  );
}

const Section = ({ title, children }) => (
  <div style={styles.section}>
    <h2 style={styles.sectionTitle}>{title}</h2>
    {children}
  </div>
);

const Card = ({ children }) => <div style={styles.card}>{children}</div>;

const styles = {
  container: {
    padding: "30px",
    fontFamily: "'Poppins', sans-serif",
    background: "#f4f6f9",
    minHeight: "100vh",
  },
  heading: {
    textAlign: "center",
    color: "#007bff",
    fontSize: "2rem",
    marginBottom: "20px",
  },
  section: { marginBottom: "40px" },
  sectionTitle: {
    color: "#333",
    borderBottom: "2px solid #007bff",
    paddingBottom: "5px",
    marginBottom: "10px",
  },
  card: {
    background: "white",
    padding: "15px",
    borderRadius: "8px",
    boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
    marginBottom: "10px",
  },
  downloadBtn: {
    padding: "8px 12px",
    borderRadius: 6,
    border: "1px solid #007bff",
    textDecoration: "none",
    color: "#007bff",
    fontWeight: 600,
  },
};

export default DashboardStudent;
