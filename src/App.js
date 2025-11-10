import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

// Pages
import Login from "./pages/Login";
import DashboardStudent from "./pages/DashboardStudent";
import DashboardFaculty from "./pages/DashboardFaculty";
import DashboardAdmin from "./pages/DashboardAdmin";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/student" element={<DashboardStudent />} />
        <Route path="/faculty" element={<DashboardFaculty />} />
        <Route path="/admin" element={<DashboardAdmin />} />
      </Routes>
    </Router>
  );
}

export default App;
