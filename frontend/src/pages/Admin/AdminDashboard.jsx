
// src/pages/AdminDashboard.jsx
import React, { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../../api";
import { AuthContext } from "../../context/AuthContext";

// 👇 new child components
import AdminExecutives from "./AdminExecutives";
import AdminTicketingStaff from "./AdminTicketingStaff";
import AdminTicketingSales from "./AdminTicketingSales";
import AdminEnquiries from "./AdminEnquiries";
const AdminDashboard = () => {
  const { role, loading, setRole, setUserId } = useContext(AuthContext);
  const navigate = useNavigate();

  // which panel is active (tab)
  // "executive" | "staff" | "sales"
  const [activePanel, setActivePanel] = useState("executive");

  // Redirect if not admin
  useEffect(() => {
    if (!loading && role && role !== "admin") {
      navigate("/login");
    }
  }, [role, loading, navigate]);

  const handleLogout = async () => {
    try {
      await API.post("/auth/logout");
    } catch (err) {
      console.error("Logout error:", err);
    }
    setRole(null);
    setUserId(null);
    navigate("/login");
  };

  if (loading) {
    return <div style={{ padding: 40 }}>Loading...</div>;
  }

  if (role !== "admin") {
    return <div style={{ padding: 40 }}>Unauthorized</div>;
  }

  return (
    <>
      <style>{`
        .tp-admin-page {
          min-height: calc(100vh - 160px);
          padding: 32px 16px 40px 16px;
          background:
            radial-gradient(circle at 0% 0%, rgba(56, 189, 248, 0.15), transparent 55%),
            radial-gradient(circle at 100% 0%, rgba(251, 146, 60, 0.12), transparent 60%),
            radial-gradient(circle at 50% 100%, rgba(129, 140, 248, 0.12), transparent 60%),
            #f3f4f6;
          color: #0f172a;
        }

        .tp-admin-inner {
          max-width: 1120px;
          margin: 0 auto;
          display: flex;
          flex-direction: column;
          gap: 22px;
        }

        .tp-admin-header {
          display: flex;
          flex-wrap: wrap;
          gap: 14px;
          justify-content: space-between;
          align-items: center;
        }

        .tp-admin-title {
          font-size: 24px;
          font-weight: 800;
        }

        .tp-admin-title span {
          background: linear-gradient(120deg, #38bdf8, #6366f1, #f97316);
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
        }

        .tp-admin-subtitle {
          font-size: 13px;
          color: #6b7280;
        }

        .tp-admin-profile-card {
          padding: 16px 18px;
          border-radius: 18px;
          background:
            radial-gradient(circle at 0% 0%, rgba(56, 189, 248, 0.14), transparent 55%),
            rgba(255, 255, 255, 0.95);
          border: 1px solid rgba(148, 163, 184, 0.7);
          box-shadow:
            0 16px 36px rgba(15, 23, 42, 0.12),
            inset 0 0 0 1px rgba(255, 255, 255, 0.7);
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          flex-wrap: wrap;
        }

        .tp-admin-profile-main {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .tp-admin-avatar {
          width: 44px;
          height: 44px;
          border-radius: 999px;
          background: radial-gradient(circle at 30% 0%, #eff6ff, #38bdf8, #6366f1);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 20px;
          color: #0f172a;
          box-shadow:
            0 14px 30px rgba(59, 130, 246, 0.45),
            inset 0 0 0 1px rgba(255, 255, 255, 0.9);
        }

        .tp-admin-profile-text {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        .tp-admin-name {
          font-weight: 700;
          font-size: 15px;
        }

        .tp-admin-role-pill {
          font-size: 11px;
          padding: 3px 8px;
          border-radius: 999px;
          text-transform: uppercase;
          letter-spacing: 0.14em;
          background: rgba(15, 23, 42, 0.06);
          color: #111827;
          align-self: flex-start;
        }

        .tp-admin-profile-meta {
          font-size: 12px;
          color: #6b7280;
        }

        .tp-admin-profile-actions {
          margin-left: auto;
          display: flex;
          align-items: center;
          gap: 10px;
          flex-wrap: wrap;
          justify-content: flex-end;
        }

        {/* .tp-admin-tab-group {
          display: inline-flex;
          padding: 3px;
          border-radius: 999px;
          background: rgba(15, 23, 42, 0.04);
          border: 1px solid rgba(148, 163, 184, 0.6);
        } */}
        .tp-admin-tab-group {
          display: inline-flex;
          padding: 3px;
          border-radius: 999px;
          background: rgba(15, 23, 42, 0.04);
          border: 1px solid rgba(148, 163, 184, 0.6);
          gap: 4px;
          max-width: 100%;
          overflow-x: auto;
          overflow-y: hidden;
          -webkit-overflow-scrolling: touch;
          scrollbar-width: thin;
        }

        .tp-admin-tab {
          border: none;
          cursor: pointer;
          padding: 6px 12px;
          border-radius: 999px;
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: 0.14em;
          background: transparent;
          color: #6b7280;
        }

        .tp-admin-tab-active {
          background: linear-gradient(135deg, #38bdf8, #6366f1);
          color: #f9fafb;
          box-shadow:
            0 8px 18px rgba(59, 130, 246, 0.4),
            inset 0 0 0 1px rgba(255, 255, 255, 0.8);
        }

        .tp-admin-logout-btn {
          padding: 7px 14px;
          border-radius: 999px;
          border: none;
          cursor: pointer;
          font-size: 12px;
          font-weight: 600;
          background: rgba(248, 113, 113, 0.1);
          color: #b91c1c;
          border: 1px solid rgba(248, 113, 113, 0.4);
        }

        .tp-admin-grid {
          display: grid;
          grid-template-columns: minmax(0, 1fr);
          gap: 18px;
        }

        /* Card, list, buttons etc are still used inside child components */
        .tp-admin-card {
          padding: 18px 18px 16px 18px;
          border-radius: 18px;
          background: rgba(255, 255, 255, 0.96);
          border: 1px solid rgba(209, 213, 219, 0.9);
          box-shadow:
            0 14px 32px rgba(15, 23, 42, 0.1),
            inset 0 0 0 1px rgba(255, 255, 255, 0.8);
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .tp-admin-card-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
        }

        .tp-admin-card-title {
          font-size: 15px;
          font-weight: 700;
        }

        .tp-admin-card-sub {
          font-size: 12px;
          color: #6b7280;
        }

        .tp-admin-chip {
          font-size: 11px;
          padding: 4px 10px;
          border-radius: 999px;
          border: 1px solid rgba(148, 163, 184, 0.7);
          background: rgba(248, 250, 252, 0.95);
        }

        .tp-admin-form {
          display: flex;
          flex-direction: column;
          gap: 8px;
          margin-top: 4px;
        }

        .tp-admin-form-row {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }

        .tp-admin-input {
          flex: 1;
          min-width: 0;
          padding: 8px 10px;
          border-radius: 10px;
          border: 1px solid rgba(209, 213, 219, 0.9);
          font-size: 13px;
          background: rgba(249, 250, 251, 0.96);
        }

        .tp-admin-input:focus {
          outline: none;
          border-color: #38bdf8;
          box-shadow: 0 0 0 2px rgba(56, 189, 248, 0.2);
          background: #ffffff;
        }

        .tp-admin-small-btn {
          padding: 8px 14px;
          border-radius: 999px;
          border: none;
          cursor: pointer;
          background: linear-gradient(135deg, #38bdf8, #6366f1);
          color: #f9fafb;
          font-size: 13px;
          font-weight: 600;
          white-space: nowrap;
        }

        .tp-admin-search {
          margin-top: 4px;
          display: flex;
          justify-content: space-between;
          gap: 8px;
          align-items: center;
        }

        .tp-admin-search-input {
          flex: 1;
          padding: 7px 10px;
          border-radius: 999px;
          border: 1px solid rgba(209, 213, 219, 0.9);
          font-size: 12px;
          background: rgba(249, 250, 251, 0.96);
        }

        .tp-admin-list {
          margin-top: 6px;
          display: flex;
          flex-direction: column;
          gap: 8px;
          max-height: 260px;
          overflow-y: auto;
        }

        .tp-admin-item-card {
          padding: 8px 10px;
          border-radius: 12px;
          background: rgba(248, 250, 252, 0.98);
          border: 1px solid rgba(229, 231, 235, 1);
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 8px;
          font-size: 13px;
        }

        .tp-admin-item-main {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        .tp-admin-item-name {
          font-weight: 600;
          color: #111827;
        }

        .tp-admin-item-username {
          font-size: 11px;
          color: #6b7280;
        }

        .tp-admin-item-right {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .tp-status-pill {
          padding: 3px 10px;
          border-radius: 999px;
          font-size: 11px;
          font-weight: 500;
        }

        .tp-status-active {
          background: rgba(34, 197, 94, 0.12);
          color: #15803d;
          border: 1px solid rgba(22, 163, 74, 0.4);
        }

        .tp-status-inactive {
          background: rgba(248, 113, 113, 0.12);
          color: #b91c1c;
          border: 1px solid rgba(239, 68, 68, 0.4);
        }

        .tp-toggle-btn {
          padding: 6px 10px;
          border-radius: 999px;
          border: none;
          cursor: pointer;
          font-size: 11px;
          font-weight: 600;
          background: rgba(15, 23, 42, 0.06);
          color: #111827;
        }

        .tp-admin-pagination {
          margin-top: 6px;
          display: flex;
          justify-content: flex-end;
          gap: 6px;
          align-items: center;
          font-size: 11px;
          color: #6b7280;
        }

        .tp-page-btn {
          padding: 4px 8px;
          border-radius: 999px;
          border: 1px solid rgba(209, 213, 219, 0.9);
          background: #ffffff;
          cursor: pointer;
          font-size: 11px;
        }

        .tp-page-btn:disabled {
          opacity: 0.5;
          cursor: default;
        }

        .tp-admin-error {
          margin-top: 6px;
          font-size: 12px;
          color: #b91c1c;
        }
         /* 📱 Mobile / small screens: stack tabs & logout nicely */
        @media (max-width: 640px) {
          .tp-admin-profile-card {
            align-items: flex-start;
          }

          .tp-admin-profile-actions {
            width: 100%;
            margin-left: 0;
            flex-direction: column;
            align-items: flex-end;
          }

          .tp-admin-tab-group {
            width: 100%;
            align-self: stretch;
          }
        }
      `}</style>

      <section className="tp-admin-page">
        <div className="tp-admin-inner">
          {/* Header */}
          <div className="tp-admin-header">
            <div>
              <h1 className="tp-admin-title">
                <span>Admin</span> workspace
              </h1>
              <div className="tp-admin-subtitle">
                Create and manage executives, ticketing staff & ticketing sales.
              </div>
            </div>
          </div>

          {/* Profile + Tabs */}
          <div className="tp-admin-profile-card">
            <div className="tp-admin-profile-main">
              <div className="tp-admin-avatar">A</div>
              <div className="tp-admin-profile-text">
                <span className="tp-admin-name">Trippens Admin</span>
                <span className="tp-admin-role-pill">Admin</span>
                <span className="tp-admin-profile-meta">
                  Controls access for executives, ticketing desk & sales.
                </span>
              </div>
            </div>

            <div className="tp-admin-profile-actions">
              <div className="tp-admin-tab-group">
                <button
                  type="button"
                  className={
                    "tp-admin-tab " +
                    (activePanel === "executive" ? "tp-admin-tab-active" : "")
                  }
                  onClick={() => setActivePanel("executive")}
                >
                  Executive
                </button>

                <button
                  type="button"
                  className={
                    "tp-admin-tab " +
                    (activePanel === "staff" ? "tp-admin-tab-active" : "")
                  }
                  onClick={() => setActivePanel("staff")}
                >
                  Ticketing staff
                </button>

                <button
                  type="button"
                  className={
                    "tp-admin-tab " +
                    (activePanel === "sales" ? "tp-admin-tab-active" : "")
                  }
                  onClick={() => setActivePanel("sales")}
                >
                  Ticketing sales
                </button>
                 <button
                  type="button"
                  className={
                    "tp-admin-tab " +
                    (activePanel === "enquiries" ? "tp-admin-tab-active" : "")
                  }
                  onClick={() => setActivePanel("enquiries")}
                >
                  Enquiries
                </button>
              </div>

              <button
                type="button"
                className="tp-admin-logout-btn"
                onClick={handleLogout}
              >
                Logout
              </button>
            </div>
          </div>

          {/* Panels */}
          <div className="tp-admin-grid">
            {activePanel === "executive" && <AdminExecutives />}

            {activePanel === "staff" && <AdminTicketingStaff />}

            {activePanel === "sales" && <AdminTicketingSales />}
             {activePanel === "enquiries" && <AdminEnquiries />}
          </div>
        </div>
      </section>
    </>
  );
};

export default AdminDashboard;
