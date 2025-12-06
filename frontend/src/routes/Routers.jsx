import React from "react";
import Home from "../pages/Home";
import Login from "../pages/Login";
import Unauthorized from "../pages/Unauthorized";
import ProtectedRoute from "./ProtectedRoute";
import AdminDashboard from "../pages/Admin/AdminDashboard";
import ExecutiveDashboard from "../pages/Executive/ExecutiveDashboard";
import TicketingDashboard from "../pages/TicketingStaff/TicketingDashboard";
import TicketingSalesDashboard from "../pages/TicketingSales/TicketingSalesDashboard";
import { Routes, Route } from "react-router-dom";

const Routers = () => {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/unauthorized" element={<Unauthorized />} />
      <Route
        path="/adminDashboard"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/executiveDashboard"
        element={
          <ProtectedRoute allowedRoles={["executive"]}>
            <ExecutiveDashboard />
          </ProtectedRoute>
        }
      />
       <Route
        path="/ticketingDashboard"
        element={
          <ProtectedRoute allowedRoles={["ticketingstaff"]}>
            <TicketingDashboard />
          </ProtectedRoute>
        }
      />
       <Route
        path="/ticketingsalesdashboard"
        element={
          <ProtectedRoute allowedRoles={["ticketingsales"]}>
            <TicketingSalesDashboard />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
};

export default Routers;
