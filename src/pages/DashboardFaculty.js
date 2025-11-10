import React, { useEffect, useState } from "react";
import API from "../services/api";

function DashboardFaculty() {
  // --- read the exact user saved at login ---
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  // Show correct faculty identity; no fallbacks to dummy values.
  const facultyName = user?.name || "Faculty";
  const facultyId = user?.facultyId || "";
  const isFaculty = user?.role === "faculty";

  /* ---------------- Assignments ---------------- */
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [description, setDescription] = useState("");
  const [department, setDepartment] = useState("");
  const [year, setYear] = useState("");
  const [section, setSection] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // history
  const [showAssignHistory, setShowAssignHistory] = useState(false);
  const [myAssignments, setMyAssignments] = useState([]);
  const [loadingAssignList, setLoadingAssignList] = useState(false);

  const loadMyAssignments = async () => {
    setLoadingAssignList(true);
    try {
      const { data } = await API.get(`/assignments/faculty/${encodeURIComponent(facultyName)}`);
      setMyAssignments(Array.isArray(data) ? data : []);
    } catch {
      setMyAssignments([]);
    } finally {
      setLoadingAssignList(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    if (!title.trim() || !subject.trim() || !department.trim() || !year.toString().trim() || !section.trim() || !dueDate) {
      setMessage("❌ Fill title, subject, department, year, section, due date.");
      return;
    }
    setSubmitting(true);
    try {
      await API.post("/assignments/create", {
        title: title.trim(),
        description: description.trim(),
        subject: subject.trim(),
        facultyName,
        department: department.trim(),
        year: String(year).trim(),
        section: section.trim(),
        dueDate: new Date(dueDate).toISOString(),
      });
      setMessage("✅ Assignment posted.");
      setTitle(""); setSubject(""); setDescription(""); setDepartment(""); setYear(""); setSection(""); setDueDate("");
      if (showAssignHistory) loadMyAssignments();
    } catch (err) {
      console.error(err);
      setMessage("❌ Failed to post assignment.");
    } finally {
      setSubmitting(false);
    }
  };

  const deleteAssignment = async (id) => {
    if (!window.confirm("Delete this assignment?")) return;
    try {
      await API.delete(`/assignments/${id}`);
      setMyAssignments((prev) => prev.filter((a) => a._id !== id));
    } catch (e) {
      console.error(e);
      alert("Failed to delete assignment.");
    }
  };

  /* ---------------- Notices ---------------- */
  const [nTitle, setNTitle] = useState("");
  const [nMessage, setNMessage] = useState("");
  const [nDept, setNDept] = useState("");
  const [nYear, setNYear] = useState("");
  const [nSection, setNSection] = useState("");
  const [nSubmitting, setNSubmitting] = useState(false);
  const [nStatus, setNStatus] = useState("");

  const [showNoticeHistory, setShowNoticeHistory] = useState(false);
  const [myNotices, setMyNotices] = useState([]);
  const [loadingNotices, setLoadingNotices] = useState(false);

  const loadMyNotices = async () => {
    setLoadingNotices(true);
    try {
      const { data } = await API.get(`/notices/faculty/${encodeURIComponent(facultyName)}`);
      setMyNotices(Array.isArray(data) ? data : []);
    } catch {
      setMyNotices([]);
    } finally {
      setLoadingNotices(false);
    }
  };

  const handlePostNotice = async (e) => {
    e.preventDefault();
    setNStatus("");
    if (!nTitle.trim() || !nMessage.trim() || !nDept.trim() || !nYear.toString().trim() || !nSection.trim()) {
      setNStatus("❌ Fill title, message, department, year, and section.");
      return;
    }
    setNSubmitting(true);
    try {
      const res = await API.post("/notices/create", {
        title: nTitle.trim(),
        message: nMessage.trim(),
        issuedBy: facultyName,
        department: nDept.trim().toUpperCase(),
        year: String(nYear).trim(),
        section: nSection.trim().toUpperCase(),
        type: "Academic",
        scope: "targeted",
      });
      if (res.status >= 200 && res.status < 300) {
        setNStatus("✅ Notice posted.");
        setNTitle(""); setNMessage(""); setNDept(""); setNYear(""); setNSection("");
        if (showNoticeHistory) loadMyNotices();
      } else {
        setNStatus(`❌ Unexpected status: ${res.status}`);
      }
    } catch (err) {
      console.error(err);
      const msg = err?.response?.data?.error || err?.message || "Failed to create notice.";
      setNStatus(`❌ ${msg}`);
    } finally {
      setNSubmitting(false);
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

  /* ---------------- Resources (Notes) ---------------- */
  const [resourceFile, setResourceFile] = useState(null);
  const [resourceTitle, setResourceTitle] = useState("");
  const [resourceSubject, setResourceSubject] = useState("");
  const [resourceDept, setResourceDept] = useState("");
  const [resourceYear, setResourceYear] = useState("");
  const [resourceSection, setResourceSection] = useState("");
  const [resourceMsg, setResourceMsg] = useState("");

  const [showResourceHistory, setShowResourceHistory] = useState(false);
  const [myResources, setMyResources] = useState([]);
  const [loadingResources, setLoadingResources] = useState(false);

  const loadMyResources = async () => {
    setLoadingResources(true);
    try {
      const { data } = await API.get(`/resources/faculty/${encodeURIComponent(facultyName)}`);
      setMyResources(Array.isArray(data) ? data : []);
    } catch {
      setMyResources([]);
    } finally {
      setLoadingResources(false);
    }
  };

  const handleResourceUpload = async (e) => {
    e.preventDefault();
    setResourceMsg("");
    if (!resourceFile) {
      setResourceMsg("❌ Please select a file");
      return;
    }
    const formData = new FormData();
    formData.append("file", resourceFile);
    formData.append("title", resourceTitle);
    formData.append("subject", resourceSubject);
    formData.append("facultyName", facultyName);
    formData.append("department", resourceDept);
    formData.append("year", resourceYear);
    formData.append("section", resourceSection);
    try {
      await API.post("/resources/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setResourceMsg("✅ File uploaded.");
      setResourceTitle(""); setResourceSubject(""); setResourceDept(""); setResourceYear(""); setResourceSection("");
      setResourceFile(null);
      if (showResourceHistory) loadMyResources();
    } catch (err) {
      console.error(err);
      setResourceMsg("❌ Upload failed.");
    }
  };

  const deleteResource = async (id) => {
    if (!window.confirm("Delete this file?")) return;
    try {
      await API.delete(`/resources/${id}`);
      setMyResources((prev) => prev.filter((r) => r._id !== id));
    } catch (e) {
      console.error(e);
      alert("Failed to delete file.");
    }
  };

  /* ---------------- ATTENDANCE (restored) ---------------- */
  const [aSubject, setASubject] = useState("");
  const [aDept, setADept] = useState("");
  const [aYear, setAYear] = useState("");
  const [aSection, setASection] = useState("");
  const [aPeriod, setAPeriod] = useState("");
  const [aDate, setADate] = useState(() => new Date().toISOString().slice(0, 10));
  const [attMsg, setAttMsg] = useState("");
  const [starting, setStarting] = useState(false);

  const [todaySessions, setTodaySessions] = useState([]);
  const [loadingSessions, setLoadingSessions] = useState(true);
  const [currentSession, setCurrentSession] = useState(null);
  const [studentsList, setStudentsList] = useState([]);
  // presentSet now stores the regNos of students who are ABSENT
  const [presentSet, setPresentSet] = useState(new Set()); 
  const [submittingSession, setSubmittingSession] = useState(false);

  const loadTodaySessions = async () => {
    setLoadingSessions(true);
    try {
      const { data } = await API.get(`/class-sessions/faculty/${encodeURIComponent(facultyName)}/today`);
      setTodaySessions(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error(e);
      setTodaySessions([]);
    } finally {
      setLoadingSessions(false);
    }
  };

  useEffect(() => {
    loadTodaySessions();
    // eslint-disable-next-line
  }, [facultyName]);

  const startSession = async (e) => {
    e.preventDefault();
    setAttMsg("");
    if (!aSubject || !aDept || !aYear || !aSection || !aPeriod) {
      setAttMsg("❌ Fill subject, dept, year, section, and period.");
      return;
    }
    setStarting(true);
    try {
      const payload = {
        facultyName,
        subject: aSubject.trim(),
        department: aDept.trim(),
        year: String(aYear).trim(),
        section: aSection.trim(),
        period: String(aPeriod).trim(),
        date: aDate,
      };
      const { data } = await API.post("/class-sessions/create", payload);
      const session = data.session;
      setAttMsg("✅ Session ready. Scroll to the list below.");
      setCurrentSession(session);
      setStudentsList(session?.students || []);
      // Initialize presentSet (now absentSet) with students who were initially recorded as Absent, and the rest (Present) are unchecked.
      setPresentSet(new Set((session?.students || []).filter((s) => s.status === "Absent").map((s) => s.regNo)));
      loadTodaySessions();
    } catch (err) {
      console.error(err);
      setAttMsg("❌ Could not start session.");
    } finally {
      setStarting(false);
    }
  };

  const openSession = async (session) => {
    try {
      const { data } = await API.get(`/class-sessions/${session._id}`);
      setCurrentSession(data);
      setStudentsList(data?.students || []);
      // Initialize presentSet (now absentSet) based on retrieved status
      const init = new Set((data?.students || []).filter((s) => s.status === "Absent").map((s) => s.regNo));
      setPresentSet(init);
      setAttMsg(`Opened: ${data.subject} (Period ${data.period})`);
    } catch (e) {
      console.error(e);
      setAttMsg("❌ Failed to open session.");
    }
  };

  const toggleCheckbox = (regNo) => {
    setPresentSet((prev) => {
      const next = new Set(prev);
      if (next.has(regNo)) next.delete(regNo); // was absent -> become present (unchecked)
      else next.add(regNo);                    // was present -> become absent (checked)
      return next;
    });
  };

  const submitAttendance = async () => {
    if (!currentSession?._id) {
      setAttMsg("❌ Open a session first.");
      return;
    }
    setSubmittingSession(true);
    try {
      // all regNos in the class:
      const allRegNos = studentsList.map(s => s.regNo);
      // presentSet is now the "absentSet"
      const absent = Array.from(presentSet); 
      const absentSet = new Set(absent);
      // The students who are present are those NOT in the absentSet
      const present = allRegNos.filter(r => !absentSet.has(r)); 

      const { data } = await API.post(`/class-sessions/${currentSession._id}/submit`, { present });
      setAttMsg(`✅ Attendance submitted. Absent: ${data.absentCount}`);
      openSession(currentSession); // refresh
    } catch (e) {
      console.error(e);
      setAttMsg("❌ Submit failed.");
    } finally {
      setSubmittingSession(false);
    }
  };

  return (
    <div style={styles.page}>
      <h1 style={styles.h1}>👨‍🏫 Faculty Dashboard</h1>

      {/* Identity line */}
      <p>
        Welcome, <b>{isFaculty ? facultyName : (facultyName + " (not faculty role)")}</b>
      </p>
      <p style={{ marginTop: -8, color: "#666" }}>
        ID: {isFaculty ? (facultyId || "(ID unavailable)") : "(login as faculty to see ID)"}
      </p>
      {!isFaculty && (
        <p style={{ marginTop: 6, color: "#b91c1c" }}>
          You are not logged in as <b>faculty</b>. Please log out and log in with your faculty account (facultyId: 123456).
        </p>
      )}

      {/* ========== ATTENDANCE (restored) ========== */}
      <section style={styles.section}>
        <h2 style={styles.h2}>🟩 Attendance – Start / Manage Session</h2>

        <form onSubmit={startSession} style={styles.form}>
          <div style={styles.grid4}>
            <div>
              <label style={styles.label}>Subject</label>
              <input style={styles.input} value={aSubject} onChange={(e) => setASubject(e.target.value)} placeholder="DBMS" required />
            </div>
            <div>
              <label style={styles.label}>Date</label>
              <input type="date" style={styles.input} value={aDate} onChange={(e) => setADate(e.target.value)} required />
            </div>
            <div>
              <label style={styles.label}>Period</label>
              <input style={styles.input} value={aPeriod} onChange={(e) => setAPeriod(e.target.value)} placeholder="1" required />
            </div>
            <div />
          </div>

          <div style={styles.grid4}>
            <div>
              <label style={styles.label}>Department</label>
              <input style={styles.input} value={aDept} onChange={(e) => setADept(e.target.value)} placeholder="CSE" required />
            </div>
            <div>
              <label style={styles.label}>Year</label>
              <input style={styles.input} value={aYear} onChange={(e) => setAYear(e.target.value)} placeholder="2" required />
            </div>
            <div>
              <label style={styles.label}>Section</label>
              <input style={styles.input} value={aSection} onChange={(e) => setASection(e.target.value)} placeholder="B" required />
            </div>
            <div>
              <button type="submit" style={styles.button} disabled={starting}>
                {starting ? "Preparing..." : "Start / Open Session"}
              </button>
            </div>
          </div>
        </form>

        {!!attMsg && (
          <p style={{ marginTop: 8, color: attMsg.startsWith("✅") ? "green" : "#b00" }}>
            {attMsg}
          </p>
        )}

        <div style={{ marginTop: 14 }}>
          <h3 style={{ margin: "12px 0 8px" }}>📅 Today’s Sessions</h3>
          {loadingSessions ? (
            <p>Loading…</p>
          ) : todaySessions.length === 0 ? (
            <p>No sessions yet.</p>
          ) : (
            <div style={{ display: "grid", gap: 8 }}>
              {todaySessions.map((s) => (
                <div
                  key={s._id}
                  style={{
                    ...styles.card,
                    cursor: "pointer",
                    border: currentSession?._id === s._id ? "2px solid #007bff" : "1px solid #e1e1e1",
                  }}
                  onClick={() => openSession(s)}
                >
                  <b>{s.subject}</b> — Dept {s.department} / Year {s.year} / Sec {s.section} — Period {s.period}
                </div>
              ))}
            </div>
          )}
        </div>

        {currentSession && (
          <div style={{ marginTop: 14 }}>
            <h3 style={{ margin: "12px 0 8px" }}>
              👥 {currentSession.subject} • {currentSession.department}-{currentSession.year}-{currentSession.section} • Period {currentSession.period}
            </h3>
            <p style={{ margin: "0 0 8px", fontWeight: "bold", color: "#b91c1c" }}>
              *Check the box to mark the student as **ABSENT**.*
            </p>

            {/* Grid of regNos with left checkbox */}
            <div style={styles.gridStudents}>
              {studentsList.length === 0 ? (
                <p>No students found for this class.</p>
              ) : (
                studentsList.map((stu) => (
                  <label key={stu.regNo} style={styles.studentTile}>
                    <input
                      type="checkbox"
                      // Invert logic: checked means the regNo IS in the set (i.e., ABSENT)
                      checked={presentSet.has(stu.regNo)}
                      onChange={() => toggleCheckbox(stu.regNo)}
                      style={{ marginRight: 8 }}
                    />
                    <span>{stu.regNo}</span>
                  </label>
                ))
              )}
            </div>

            <div style={{ marginTop: 12 }}>
              <button
                className="btn"
                style={{ ...styles.button, background: "#16a34a" }}
                onClick={submitAttendance}
                disabled={submittingSession}
              >
                {submittingSession ? "Submitting..." : "Submit Attendance"}
              </button>
            </div>
          </div>
        )}
      </section>

      {/* ========== NOTICES ========== */}
      <section style={styles.section}>
        <h2 style={styles.h2}>📢 Post Notice (to Class)</h2>
        <form onSubmit={handlePostNotice} style={styles.form}>
          <label style={styles.label}>Title</label>
          <input style={styles.input} value={nTitle} onChange={(e) => setNTitle(e.target.value)} placeholder="Unit Test on Friday" required />
          <label style={styles.label}>Message</label>
          <textarea style={{ ...styles.input, minHeight: 100, resize: "vertical" }} value={nMessage} onChange={(e) => setNMessage(e.target.value)} placeholder="Details…" required />
          <div style={styles.grid3}>
            <div>
              <label style={styles.label}>Department</label>
              <input style={styles.input} value={nDept} onChange={(e) => setNDept(e.target.value)} placeholder="CSE" required />
            </div>
            <div>
              <label style={styles.label}>Year</label>
              <input style={styles.input} value={nYear} onChange={(e) => setNYear(e.target.value)} placeholder="2" required />
            </div>
            <div>
              <label style={styles.label}>Section</label>
              <input style={styles.input} value={nSection} onChange={(e) => setNSection(e.target.value)} placeholder="B" required />
            </div>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button type="submit" style={styles.button} disabled={nSubmitting}>
              {nSubmitting ? "Posting..." : "Post Notice"}
            </button>
            <button
              type="button"
              style={{ ...styles.button, background: "#6b7280" }}
              onClick={() => { setShowNoticeHistory((v) => !v); if (!showNoticeHistory) loadMyNotices(); }}
            >
              {showNoticeHistory ? "Hide History" : "Show Notice History"}
            </button>
          </div>
          {!!nStatus && <p style={{ marginTop: 10, color: nStatus.startsWith("✅") ? "green" : "red" }}>{nStatus}</p>}
        </form>

        {showNoticeHistory && (
          <div style={{ marginTop: 12 }}>
            {loadingNotices ? <p>Loading…</p> : myNotices.length === 0 ? <p>No notices yet.</p> : (
              <div style={{ display: "grid", gap: 10 }}>
                {myNotices.map((n) => {
                  const when = n.dateIssued || n.date || n.createdAt;
                  return (
                    <div key={n._id} style={styles.card}>
                      <div style={{ fontWeight: 600 }}>{n.title}</div>
                      <div style={{ color: "#555" }}>{n.message}</div>
                      <div style={{ fontSize: 12, color: "#666", marginTop: 6 }}>
                        Target: {n.target || "class"} • {n.department}-{n.year}-{n.section}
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
          </div>
        )}
      </section>

      {/* ========== ASSIGNMENTS ========== */}
      <section style={styles.section}>
        <h2 style={styles.h2}>📚 Post Assignment</h2>
        <form onSubmit={handleSubmit} style={styles.form}>
          <label style={styles.label}>Title</label>
          <input style={styles.input} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="DBMS Unit-2 Worksheet" required />
          <label style={styles.label}>Subject</label>
          <input style={styles.input} value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="DBMS" required />
          <label style={styles.label}>Due Date</label>
          <input type="date" style={styles.input} value={dueDate} onChange={(e) => setDueDate(e.target.value)} required />
          <label style={styles.label}>Description</label>
          <textarea style={{ ...styles.input, height: 100, resize: "vertical" }} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Instructions or details" />
          <div style={styles.grid3}>
            <div>
              <label style={styles.label}>Department</label>
              <input style={styles.input} value={department} onChange={(e) => setDepartment(e.target.value)} placeholder="CSE" required />
            </div>
            <div>
              <label style={styles.label}>Year</label>
              <input style={styles.input} value={year} onChange={(e) => setYear(e.target.value)} placeholder="2" required />
            </div>
            <div>
              <label style={styles.label}>Section</label>
              <input style={styles.input} value={section} onChange={(e) => setSection(e.target.value)} placeholder="B" required />
            </div>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button type="submit" style={styles.button} disabled={submitting}>
              {submitting ? "Posting..." : "Post Assignment"}
            </button>
            <button
              type="button"
              style={{ ...styles.button, background: "#6b7280" }}
              onClick={() => { setShowAssignHistory((v) => !v); if (!showAssignHistory) loadMyAssignments(); }}
            >
              {showAssignHistory ? "Hide History" : "Show Assignment History"}
            </button>
          </div>
          {!!message && <p style={{ marginTop: 10, color: message.startsWith("✅") ? "green" : "red" }}>{message}</p>}
        </form>

        {showAssignHistory && (
          <div style={{ marginTop: 12 }}>
            {loadingAssignList ? <p>Loading…</p> : myAssignments.length === 0 ? <p>No assignments yet.</p> : (
              <div style={{ display: "grid", gap: 10 }}>
                {myAssignments.map((a) => (
                  <div key={a._id} style={styles.card}>
                    <div style={{ fontWeight: 600 }}>{a.title}</div>
                    <div style={{ color: "#555" }}>{a.subject}</div>
                    <div style={{ fontSize: 12, color: "#666", marginTop: 6 }}>
                      {a.department}-{a.year}-{a.section} • Due: {a.dueDate ? new Date(a.dueDate).toLocaleDateString("en-IN", { dateStyle: "medium" }) : "—"}
                      {a.createdAt && <> • Posted: {new Date(a.createdAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</>}
                    </div>
                    <div style={{ marginTop: 8 }}>
                      <button style={{ ...styles.button, background: "#dc2626" }} onClick={() => deleteAssignment(a._id)}>Delete</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      {/* ========== RESOURCES (NOTES) ========== */}
      <section style={styles.section}>
        <h2 style={styles.h2}>📄 Upload Study Material (PDF / PPT)</h2>
        <form onSubmit={handleResourceUpload} style={styles.form}>
          <label style={styles.label}>Title</label>
          <input style={styles.input} value={resourceTitle} onChange={(e) => setResourceTitle(e.target.value)} required />
          <label style={styles.label}>Subject</label>
          <input style={styles.input} value={resourceSubject} onChange={(e) => setResourceSubject(e.target.value)} required />
          <label style={styles.label}>Select File</label>
          <input type="file" style={styles.input} accept=".pdf,.ppt,.pptx" onChange={(e) => setResourceFile(e.target.files[0])} required />
          <div style={styles.grid3}>
            <div>
              <label style={styles.label}>Department</label>
              <input style={styles.input} value={resourceDept} onChange={(e) => setResourceDept(e.target.value)} required />
            </div>
            <div>
              <label style={styles.label}>Year</label>
              <input style={styles.input} value={resourceYear} onChange={(e) => setResourceYear(e.target.value)} required />
            </div>
            <div>
              <label style={styles.label}>Section</label>
              <input style={styles.input} value={resourceSection} onChange={(e) => setResourceSection(e.target.value)} required />
            </div>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button type="submit" style={styles.button}>Upload File</button>
            <button
              type="button"
              style={{ ...styles.button, background: "#6b7280" }}
              onClick={() => { setShowResourceHistory((v) => !v); if (!showResourceHistory) loadMyResources(); }}
            >
              {showResourceHistory ? "Hide History" : "Show Notes History"}
            </button>
          </div>
          {!!resourceMsg && <p style={{ marginTop: 10, color: resourceMsg.startsWith("✅") ? "green" : "red" }}>{resourceMsg}</p>}
        </form>

        {showResourceHistory && (
          <div style={{ marginTop: 12 }}>
            {loadingResources ? <p>Loading…</p> : myResources.length === 0 ? <p>No files yet.</p> : (
              <div style={{ display: "grid", gap: 10 }}>
                {myResources.map((r) => (
                  <div key={r._id} style={styles.card}>
                    <div style={{ fontWeight: 600 }}>{r.title}</div>
                    <div style={{ color: "#555" }}>{r.subject}</div>
                    <div style={{ fontSize: 12, color: "#666", marginTop: 6 }}>
                      {r.department}-{r.year}-{r.section}
                      {r.createdAt && <> • Uploaded: {new Date(r.createdAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</>}
                    </div>
                    {r.fileUrl && (
                      <div style={{ marginTop: 6 }}>
                        <a href={r.fileUrl} target="_blank" rel="noreferrer">Open file</a>
                      </div>
                    )}
                    <div style={{ marginTop: 8 }}>
                      <button style={{ ...styles.button, background: "#dc2626" }} onClick={() => deleteResource(r._id)}>Delete</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}

const styles = {
  page: { padding: 24, fontFamily: "'Poppins', sans-serif", background: "#f4f6f9", minHeight: "100vh" },
  h1: { margin: 0, color: "#007bff" },
  h2: { margin: "18px 0 10px", color: "#333" },
  section: { background: "#fff", padding: 16, borderRadius: 10, boxShadow: "0 2px 8px rgba(0,0,0,0.08)", marginTop: 16 },
  form: { display: "flex", flexDirection: "column", gap: 8 },
  label: { fontWeight: 600, marginTop: 4 },
  input: { padding: 10, borderRadius: 6, border: "1px solid #ccc", background: "#fff" },
  grid3: { display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 },
  grid4: { display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 10 },
  button: { marginTop: 6, padding: "10px 14px", background: "#007bff", color: "#fff", border: 0, borderRadius: 6, cursor: "pointer" },
  card: { background: "#fff", padding: 12, borderRadius: 8, boxShadow: "0 1px 5px rgba(0,0,0,0.06)" },
  gridStudents: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: 10 },
  studentTile: { display: "flex", alignItems: "center", padding: "10px 12px", borderRadius: 8, border: "1px solid #e5e5e5", background: "#fff" },
};

export default DashboardFaculty;