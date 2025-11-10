import React, { useState, useEffect } from "react";
import API from "../services/api";

function Login() {
  const [role, setRole] = useState("student");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [gridValues, setGridValues] = useState([]);
  const [enteredGridValues, setEnteredGridValues] = useState([]);
  const [message, setMessage] = useState("");

  // Generate 2 random grid labels for faculty
  useEffect(() => {
    if (role === "faculty") {
      generateRandomGrid();
    }
  }, [role]);

  const generateRandomGrid = () => {
    const allGrids = Array.from({ length: 20 }, (_, i) => `G${String(i + 1).padStart(2, "0")}`);
    const randomGrids = [];
    while (randomGrids.length < 2) {
      const rand = allGrids[Math.floor(Math.random() * allGrids.length)];
      if (!randomGrids.includes(rand)) randomGrids.push(rand);
    }
    setGridValues(randomGrids);
    setEnteredGridValues([]); // reset inputs
  };

  const validateInputs = () => {
    if (role === "student" && !/^[A-Za-z0-9]+$/.test(identifier)) {
      setMessage("❌ Registration number must contain only letters and numbers.");
      return false;
    }
    if (role === "faculty" && !/^\d{6}$/.test(identifier)) {
      setMessage("❌ Faculty ID must be a 6-digit number.");
      return false;
    }
    if (role === "admin" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identifier)) {
      setMessage("❌ Enter a valid email address.");
      return false;
    }
    if (!/^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*#?&]).{6,}$/.test(password)) {
      setMessage("❌ Password must have a letter, number & special character.");
      return false;
    }
    return true;
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setMessage("");
    if (!validateInputs()) return;

    try {
      // IMPORTANT:
      // Always send identifier in the "email" field.
      // Backend matches it against { email OR regNo OR facultyId }.
      let payload = { email: identifier, password, role };

      // Keep faculty grid values in payload if you need them later (backend currently ignores)
      if (role === "faculty") {
        payload.gridLabels = gridValues;
        payload.enteredGridValues = enteredGridValues;
      }

      const res = await API.post("/auth/login", payload);

      const user = res?.data?.user;
      if (!user) {
        setMessage("❌ Invalid response from server.");
        return;
      }

      // Save session (no token returned by backend)
      localStorage.setItem("user", JSON.stringify(user));

      setMessage(`✅ Logged in as ${user.role}`);

      // Redirect based on actual user.role from backend
      if (user.role === "admin") window.location.href = "/admin";
      else if (user.role === "faculty") window.location.href = "/faculty";
      else window.location.href = "/student";
    } catch (err) {
      console.error(err);
      setMessage("❌ Invalid credentials");
    }
  };

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        height: "100vh",
        background: "#eef2f7",
        fontFamily: "'Poppins', sans-serif",
      }}
    >
      {/* Logo Outside Box */}
      <img
        src="https://vumoodle.in/pluginfile.php/2/course/section/122/LOGO.jpg"
        alt="Vignan Logo"
        style={{ width: "500px", marginBottom: "15px" }}
      />

      {/* Login Box */}
      <form
        onSubmit={handleLogin}
        style={{
          background: "white",
          padding: "40px",
          borderRadius: "10px",
          boxShadow: "0 4px 15px rgba(0,0,0,0.1)",
          width: "420px",
        }}
      >
        <h2 style={{ marginBottom: "20px", textAlign: "center", color: "#333" }}> Login</h2>

        {/* Role Dropdown */}
        <label style={{ display: "block", marginBottom: "6px" }}>Select Role</label>
        <select
          value={role}
          onChange={(e) => setRole(e.target.value)}
          style={{
            width: "100%",
            padding: "8px",
            marginBottom: "15px",
            borderRadius: "5px",
            border: "1px solid #ccc",
          }}
        >
          <option value="student">Student</option>
          <option value="faculty">Faculty</option>
          <option value="admin">Admin</option>
        </select>

        {/* Student Fields */}
        {role === "student" && (
          <>
            <label>Registration Number</label>
            <input
              type="text"
              placeholder="e.g., 231FA04G78"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              required
              style={inputStyle}
            />
            <label>Password</label>
            <input
              type="password"
              placeholder="Enter Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              style={inputStyle}
            />
          </>
        )}

        {/* Faculty Fields */}
        {role === "faculty" && (
          <>
            <label>Faculty ID</label>
            <input
              type="text"
              placeholder="6-digit Faculty ID"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              required
              style={inputStyle}
            />
            <label>Password</label>
            <input
              type="password"
              placeholder="Enter Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              style={inputStyle}
            />
            {/* 2 Random Grid Inputs */}
            <div style={{ background: "#f9f9f9", padding: "10px", borderRadius: "8px" }}>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "8px",
                }}
              >
                {gridValues.map((grid, idx) => (
                  <div key={idx}>
                    <label>{grid}</label>
                    <input
                      type="text"
                      placeholder="Enter value"
                      value={enteredGridValues[idx] || ""}
                      onChange={(e) => {
                        const updated = [...enteredGridValues];
                        updated[idx] = e.target.value;
                        setEnteredGridValues(updated);
                      }}
                      required
                      style={inputStyle}
                    />
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {/* Admin Fields */}
        {role === "admin" && (
          <>
            <label>Admin Email</label>
            <input
              type="email"
              placeholder="admin@example.com"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              required
              style={inputStyle}
            />
            <label>Password</label>
            <input
              type="password"
              placeholder="Enter Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              style={inputStyle}
            />
          </>
        )}

        <button
          type="submit"
          style={{
            width: "100%",
            padding: "10px",
            background: "#007bff",
            color: "white",
            border: "none",
            borderRadius: "5px",
            cursor: "pointer",
            fontWeight: "500",
            marginTop: "10px",
          }}
        >
          Login
        </button>

        <p style={{ marginTop: "10px", color: message.startsWith("✅") ? "green" : "red" }}>
          {message}
        </p>
      </form>
    </div>
  );
}

// Common Input Style
const inputStyle = {
  width: "100%",
  marginBottom: "10px",
  padding: "8px",
  borderRadius: "5px",
  border: "1px solid #ccc",
};

export default Login;
