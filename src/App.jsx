import React from "react";
import { Routes, Route } from "react-router-dom";
import Home from "./Pages/Home";
import Signup from "./Pages/Signup";
import Login from "./Pages/Login";
import TaskDashboard from "./Pages/TaskDashboard";
import ProtectedRoute from "./Component/ProtectedRoute"; // ✅ Correct import

const App = () => {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/login" element={<Login />} />

      {/* ✅ Dashboard shows TaskDashboard only */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <TaskDashboard />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
};

export default App;
