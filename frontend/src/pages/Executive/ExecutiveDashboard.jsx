// src/pages/Executive/ExecutiveDashboard.jsx
import React, { useEffect, useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import API from "../../api";

import MakeEnquiry from "./MakeEnquiry";
import MyEnquiries from "./MyEnquiries";

const ExecutiveDashboard = () => {
  const { role, loading, setRole, setUserId } = useContext(AuthContext);
  const navigate = useNavigate();

  // which panel/tab: "make" | "list"
  const [activePanel, setActivePanel] = useState("make"); // always default to make
  // which enquiry to load into MakeEnquiry (when coming from MyEnquiries)
  const [selectedEnquiryId, setSelectedEnquiryId] = useState(null);

  // redirect if not executive
  useEffect(() => {
    if (!loading && role && role !== "executive") {
      navigate("/unauthorized");
    }
  }, [role, loading, navigate]);

  const handleOpenEnquiryInMakeTab = (enquiryId) => {
    setSelectedEnquiryId(enquiryId);
    setActivePanel("make");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const handleClearSelectedEnquiry = () => {
  setSelectedEnquiryId(null);
}

  // 🔹 Logout same as AdminDashboard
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

  if (role !== "executive") {
    return null;
  }

  return (
    <>
      <style>{`
        .tp-exec-page {
          min-height: calc(100vh - 160px);
          padding: 32px 16px 40px 16px;
          background:
            radial-gradient(circle at 0% 0%, rgba(56, 189, 248, 0.15), transparent 55%),
            radial-gradient(circle at 100% 0%, rgba(251, 146, 60, 0.12), transparent 60%),
            radial-gradient(circle at 50% 100%, rgba(129, 140, 248, 0.12), transparent 60%),
            #f3f4f6;
          color: #0f172a;
        }

        .tp-exec-inner {
          max-width: 1120px;
          margin: 0 auto;
          display: flex;
          flex-direction: column;
          gap: 22px;
        }

        .tp-exec-header {
          display: flex;
          flex-wrap: wrap;
          gap: 14px;
          justify-content: space-between;
          align-items: center;
        }

        .tp-exec-title {
          font-size: 24px;
          font-weight: 800;
        }

        .tp-exec-title span {
          background: linear-gradient(120deg, #38bdf8, #6366f1, #f97316);
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
        }

        .tp-exec-subtitle {
          font-size: 13px;
          color: #6b7280;
        }

        .tp-exec-profile-card {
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

        .tp-exec-profile-main {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .tp-exec-avatar {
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

        .tp-exec-profile-text {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        .tp-exec-name {
          font-weight: 700;
          font-size: 15px;
        }

        .tp-exec-role-pill {
          font-size: 11px;
          padding: 3px 8px;
          border-radius: 999px;
          text-transform: uppercase;
          letter-spacing: 0.14em;
          background: rgba(15, 23, 42, 0.06);
          color: #111827;
          align-self: flex-start;
        }

        .tp-exec-profile-meta {
          font-size: 12px;
          color: #6b7280;
        }

        .tp-exec-profile-actions {
          margin-left: auto;
          display: flex;
          align-items: center;
          gap: 10px;
          flex-wrap: wrap;
          justify-content: flex-end;
        }

        .tp-exec-tab-group {
          display: inline-flex;
          padding: 3px;
          border-radius: 999px;
          background: rgba(15, 23, 42, 0.04);
          border: 1px solid rgba(148, 163, 184, 0.6);
        }

        .tp-exec-tab {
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

        .tp-exec-tab-active {
          background: linear-gradient(135deg, #38bdf8, #6366f1);
          color: #f9fafb;
          box-shadow:
            0 8px 18px rgba(59, 130, 246, 0.4),
            inset 0 0 0 1px rgba(255, 255, 255, 0.8);
        }

        /* Logout button (same style idea as admin) */
        .tp-exec-logout-btn {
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

        .tp-exec-grid {
          display: grid;
          grid-template-columns: minmax(0, 1fr);
          gap: 18px;
        }

        .tp-exec-card {
          padding: 18px 18px 16px 18px;
          border-radius: 18px;
          background: rgba(255, 255, 255, 0.96);
          border: 1px solid rgba(209, 213, 219, 0.9);
          box-shadow:
            0 14px 32px rgba(15, 23, 42, 0.1),
            inset 0 0 0 1px rgba(255, 255, 255, 0.8);
          display: flex;
          flex-direction: column;
          gap: 14px;
        }

        .tp-exec-card-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
        }

        .tp-exec-card-title {
          font-size: 15px;
          font-weight: 700;
        }

        .tp-exec-card-sub {
          font-size: 12px;
          color: #6b7280;
        }

        .tp-exec-chip {
          font-size: 11px;
          padding: 4px 10px;
          border-radius: 999px;
          border: 1px solid rgba(148, 163, 184, 0.7);
          background: rgba(248, 250, 252, 0.95);
        }

        .tp-exec-form-grid {
          display: grid;
          grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
          gap: 10px;
        }

        .tp-exec-form-field {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .tp-exec-label {
          font-size: 12px;
          color: #4b5563;
        }

        .tp-exec-input,
        .tp-exec-select {
          width: 100%;
          padding: 8px 10px;
          border-radius: 10px;
          border: 1px solid rgba(209, 213, 219, 0.9);
          font-size: 13px;
          background: rgba(249, 250, 251, 0.96);
        }

        .tp-exec-input:focus,
        .tp-exec-select:focus {
          outline: none;
          border-color: #38bdf8;
          box-shadow: 0 0 0 2px rgba(56, 189, 248, 0.2);
          background: #ffffff;
        }

        .tp-exec-days-wrapper {
          margin-top: 6px;
          border-radius: 14px;
          border: 1px dashed rgba(209, 213, 219, 0.9);
          padding: 10px 10px 8px 10px;
          background: rgba(249, 250, 251, 0.95);
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .tp-exec-day-card {
          border-radius: 12px;
          padding: 8px 8px 10px 8px;
          background: #ffffff;
          border: 1px solid rgba(229, 231, 235, 1);
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .tp-exec-day-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-size: 13px;
        }

        .tp-exec-day-title {
          font-weight: 600;
          color: #111827;
        }

        .tp-exec-day-small {
          font-size: 11px;
          color: #6b7280;
        }

        .tp-exec-day-row {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 6px;
        }

        /* INLINE row for From–To–Mode */
        .tp-exec-day-row-inline {
          display: flex;
          gap: 6px;
        }
        .tp-exec-day-row-inline .tp-exec-form-field {
          flex: 1;
        }

        .tp-exec-radio-group {
          display: inline-flex;
          gap: 6px;
          font-size: 12px;
          color: #4b5563;
        }

        .tp-exec-radio-label {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          cursor: pointer;
        }

        .tp-exec-urgency-row {
          margin-top: 8px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          flex-wrap: wrap;
        }

        .tp-exec-urgency-group {
          display: inline-flex;
          gap: 10px;
          font-size: 12px;
          color: #4b5563;
        }

        .tp-exec-add-day-btn {
          margin-top: 6px;
          align-self: flex-start;
          padding: 6px 12px;
          border-radius: 999px;
          border: 1px dashed rgba(148, 163, 184, 0.9);
          background: rgba(248, 250, 252, 0.95);
          cursor: pointer;
          font-size: 12px;
          display: inline-flex;
          align-items: center;
          gap: 6px;
        }

        .tp-exec-remove-day-btn {
          margin-top: 6px;
          align-self: flex-start;
          padding: 6px 12px;
          border-radius: 999px;
          border: 1px dashed rgba(239, 68, 68, 0.8);
          background: rgba(254, 242, 242, 0.95);
          cursor: pointer;
          font-size: 12px;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          color: #b91c1c;
        }

        .tp-exec-submit-wrapper {
          flex: 1;
          display: flex;
          justify-content: flex-end;
        }

        .tp-exec-submit-btn {
          margin-top: 10px;
          padding: 9px 18px;
          border-radius: 999px;
          border: none;
          cursor: pointer;
          background: linear-gradient(135deg, #38bdf8, #6366f1, #f97316);
          background-size: 220% 220%;
          font-size: 14px;
          font-weight: 600;
          color: #f9fafb;
          box-shadow:
            0 16px 34px rgba(59, 130, 246, 0.35),
            0 0 0 1px rgba(15, 23, 42, 0.03);
          transition:
            transform 0.16s ease,
            background-position 1.8s ease,
            box-shadow 0.16s ease;
        }

        .tp-exec-submit-btn:hover {
          transform: translateY(-1px);
          background-position: 100% 0%;
        }

        .tp-exec-submit-btn:active {
          transform: translateY(1px) scale(0.98);
        }

        .tp-exec-error {
          margin-top: 6px;
          font-size: 12px;
          color: #b91c1c;
        }

        .tp-exec-success {
          margin-top: 6px;
          font-size: 12px;
          color: #15803d;
        }

        .tp-exec-list-search {
          display: flex;
          gap: 8px;
          align-items: center;
          margin-top: 4px;
        }

        .tp-exec-search-input {
          flex: 1;
          padding: 7px 10px;
          border-radius: 999px;
          border: 1px solid rgba(209, 213, 219, 0.9);
          font-size: 12px;
          background: rgba(249, 250, 251, 0.96);
        }

        .tp-exec-list {
          margin-top: 8px;
          display: flex;
          flex-direction: column;
          gap: 8px;
          max-height: 260px;
          overflow-y: auto;
        }

        .tp-exec-enquiry-card {
          padding: 9px 10px;
          border-radius: 12px;
          background: rgba(248, 250, 252, 0.98);
          border: 1px solid rgba(229, 231, 235, 1);
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 8px;
          font-size: 13px;
        }

        .tp-exec-enquiry-main {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        .tp-exec-enquiry-title {
          font-weight: 600;
          color: #111827;
        }

        .tp-exec-enquiry-sub {
          font-size: 11px;
          color: #6b7280;
        }

        .tp-exec-enquiry-right {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 4px;
        }

        .tp-exec-urgency-pill {
          padding: 3px 10px;
          border-radius: 999px;
          font-size: 11px;
          font-weight: 500;
        }

        .tp-exec-urgency-urgent {
          background: rgba(248, 113, 113, 0.12);
          color: #b91c1c;
          border: 1px solid rgba(239, 68, 68, 0.4);
        }

        .tp-exec-urgency-normal {
          background: rgba(34, 197, 94, 0.12);
          color: #15803d;
          border: 1px solid rgba(22, 163, 74, 0.4);
        }

        .tp-exec-enquiry-buttons {
          display: flex;
          gap: 6px;
        }

        .tp-exec-small-btn {
          padding: 5px 10px;
          border-radius: 999px;
          border: none;
          cursor: pointer;
          font-size: 11px;
          font-weight: 600;
          background: rgba(15, 23, 42, 0.06);
          color: #111827;
        }

        .tp-exec-pagination {
          margin-top: 6px;
          display: flex;
          justify-content: flex-end;
          gap: 6px;
          align-items: center;
          font-size: 11px;
          color: #6b7280;
        }

        .tp-exec-page-btn {
          padding: 4px 8px;
          border-radius: 999px;
          border: 1px solid rgba(209, 213, 219, 0.9);
          background: #ffffff;
          cursor: pointer;
          font-size: 11px;
        }

        .tp-exec-page-btn:disabled {
          opacity: 0.5;
          cursor: default;
        }

        @media (max-width: 800px) {
          .tp-exec-form-grid {
            grid-template-columns: minmax(0, 1fr);
          }

          .tp-exec-day-row {
            grid-template-columns: minmax(0, 1fr);
          }
        }
        /* Search row — inline on desktop, stacked on mobile */
.tp-exec-search-row {
  display: flex;
  gap: 8px;
  justify-content: space-between;
}

.tp-exec-search-row .tp-exec-search-input {
  flex: 1;
}

/* Mobile responsiveness */
@media (max-width: 600px) {
  .tp-exec-search-row {
    flex-direction: column;
  }

  .tp-exec-search-row .tp-exec-search-input {
    width: 100%;
  }
}

      `}</style>

      <section className="tp-exec-page">
        <div className="tp-exec-inner">
          <div className="tp-exec-header">
            <div>
              <h1 className="tp-exec-title">
                <span>Executive</span> workspace
              </h1>
              <div className="tp-exec-subtitle">
                Raise and track flight & ticket enquiries for Trippens.
              </div>
            </div>
          </div>

          {/* Profile / Tabs */}
          <div className="tp-exec-profile-card">
            <div className="tp-exec-profile-main">
              <div className="tp-exec-avatar">E</div>
              <div className="tp-exec-profile-text">
                <span className="tp-exec-name">Trippens Executive</span>
                <span className="tp-exec-role-pill">Executive</span>
                <span className="tp-exec-profile-meta">
                  Creates client enquiries for flight & train tickets.
                </span>
              </div>
            </div>

            <div className="tp-exec-profile-actions">
              <div className="tp-exec-tab-group">
                <button
                  type="button"
                  className={
                    "tp-exec-tab " +
                    (activePanel === "make" ? "tp-exec-tab-active" : "")
                  }
                  onClick={() => setActivePanel("make")}
                >
                  Make enquiry
                </button>
                <button
                  type="button"
                  className={
                    "tp-exec-tab " +
                    (activePanel === "list" ? "tp-exec-tab-active" : "")
                  }
                  onClick={() => setActivePanel("list")}
                >
                  My enquiries
                </button>
              </div>

              <button
                type="button"
                className="tp-exec-logout-btn"
                onClick={handleLogout}
              >
                Logout
              </button>
            </div>
          </div>

          {/* Panels */}
          <div className="tp-exec-grid">
            {activePanel === "make" && (
              <MakeEnquiry
               selectedEnquiryId={selectedEnquiryId}
               onClearSelectedEnquiry={handleClearSelectedEnquiry}
                />
            )}

            {activePanel === "list" && (
              <MyEnquiries onViewEnquiry={handleOpenEnquiryInMakeTab} />
            )}
          </div>
        </div>
      </section>
    </>
  );
};

export default ExecutiveDashboard;
