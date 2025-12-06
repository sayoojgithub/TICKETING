// src/pages/TicketingSalesDashboard.jsx
import React, { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../../api";
import { AuthContext } from "../../context/AuthContext";

const TicketingSalesDashboard = () => {
  const { role, loading, setRole, setUserId } = useContext(AuthContext);
  const navigate = useNavigate();

  const [items, setItems] = useState([]);
  const [listBusy, setListBusy] = useState(false);
  const [error, setError] = useState("");

  const [searchName, setSearchName] = useState("");
  const [searchClientId, setSearchClientId] = useState("");
  const [searchDate, setSearchDate] = useState("");
  const [salesStatusFilter, setSalesStatusFilter] = useState("all"); // 🔽 NEW

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // modal
  const [modalOpen, setModalOpen] = useState(false);
  const [modalEnquiry, setModalEnquiry] = useState(null);
  const [modalBusy, setModalBusy] = useState(false);
  const [modalError, setModalError] = useState("");
  const [statusSaving, setStatusSaving] = useState(false); // 🔽 NEW

  useEffect(() => {
    if (!loading && role && role !== "ticketingsales") {
      navigate("/unauthorized");
    }
  }, [role, loading, navigate]);

  const formatDateDDMMYYYY = (value) => {
    if (!value) return "-";
    const d = new Date(value);
    if (isNaN(d.getTime())) return "-";
    const day = String(d.getDate()).padStart(2, "0");
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const year = d.getFullYear();
    return `${day}/${month}/${year}`;
  };

  const getClientStatusLabelAndColor = (enq) => {
    if (enq.enquiryBookedByClientStatus) {
      return { label: "Booked", bg: "rgba(34,197,94,0.12)", border: "rgba(22,163,74,0.4)", color: "#166534" };
    }
    if (enq.enquiryPendingByClientStatus) {
      return { label: "Pending", bg: "rgba(251,191,36,0.12)", border: "rgba(245,158,11,0.4)", color: "#92400e" };
    }
    if (enq.enquiryCancelByClientStatus) {
      return { label: "Cancelled", bg: "rgba(248,113,113,0.12)", border: "rgba(239,68,68,0.4)", color: "#b91c1c" };
    }
    return { label: "No status", bg: "rgba(148,163,184,0.12)", border: "rgba(148,163,184,0.6)", color: "#374151" };
  };

  const fetchEnquiries = async () => {
    setListBusy(true);
    setError("");
    try {
      const res = await API.get("/ticketing-sales/enquiries", {
        params: {
          page,
          limit: 10,
          clientName: searchName || undefined,
          clientId: searchClientId || undefined,
          enquiryDate: searchDate || undefined,
          salesStatus: salesStatusFilter === "all" ? undefined : salesStatusFilter, // 🔽
        },
      });

      setItems(res.data.items || []);
      setTotalPages(res.data.totalPages || 1);
    } catch (err) {
      console.error("Ticketing sales list error:", err);
      setError(
        err.response?.data?.message || "Failed to load enquiries list."
      );
    } finally {
      setListBusy(false);
    }
  };

  useEffect(() => {
    if (role === "ticketingsales") {
      fetchEnquiries();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, searchName, searchClientId, searchDate, salesStatusFilter, role]);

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

  const handleViewResponse = async (id) => {
    if (!id) return;
    setModalOpen(true);
    setModalEnquiry(null);
    setModalError("");
    setModalBusy(true);

    try {
      const res = await API.get(`/ticketing-sales/enquiries/${id}`);
      const data = res.data.enquiry || res.data;
      setModalEnquiry(data);
    } catch (err) {
      console.error("Ticketing sales view response error:", err);
      setModalError(
        err.response?.data?.message || "Failed to load enquiry response."
      );
    } finally {
      setModalBusy(false);
    }
  };

  const closeModal = () => {
    setModalOpen(false);
    setModalEnquiry(null);
    setModalError("");
  };

  // 🔽 Update client status from modal
  const handleUpdateClientStatus = async (status) => {
    if (!modalEnquiry || !modalEnquiry._id) return;
    setStatusSaving(true);
    setModalError("");

    try {
      const res = await API.patch(
        `/ticketing-sales/enquiries/${modalEnquiry._id}/client-status`,
        { status }
      );

      const updated = res.data.enquiry || res.data;

      // update modal
      setModalEnquiry(updated);

      // update list items
      setItems((prev) =>
        prev.map((item) => (item._id === updated._id ? { ...item, ...updated } : item))
      );
    } catch (err) {
      console.error("Update client status error:", err);
      setModalError(
        err.response?.data?.message || "Failed to update client status."
      );
    } finally {
      setStatusSaving(false);
    }
  };

  const Tick = ({ on }) => (
    <span style={{ fontSize: 14, fontWeight: 600 }}>{on ? "✓" : ""}</span>
  );

  const renderAvailableRows = (enquiry) => {
    if (!enquiry || !Array.isArray(enquiry.days)) return null;
    const travelDays = enquiry.days.filter((d) => d.type === "travel");

    const rows = travelDays.filter((d) => {
      if (!d.dayResponse) return false;
      const resp = d.dayResponse;
      if (resp.status === "available") return true;
      const noSuggestions =
        !Array.isArray(d.daySuggestions) || d.daySuggestions.length === 0;
      return resp.status === "not-available" && noSuggestions;
    });

    if (!rows.length) {
      return (
        <tr>
          <td colSpan={13} style={{ fontSize: 12, color: "#6b7280" }}>
            No real responses recorded yet.
          </td>
        </tr>
      );
    }

    return rows.map((day) => {
      const resp = day.dayResponse || {};
      const noSuggestions =
        !Array.isArray(day.daySuggestions) || day.daySuggestions.length === 0;
      const isStatusNotAvailableNoSug =
        resp.status === "not-available" && noSuggestions;

      let mode = resp.mode || day.mode || null;
      let isFlight = mode === "flight" || mode === "both";
      let isTrain = mode === "train" || mode === "both";

      if (isStatusNotAvailableNoSug) {
        isFlight = false;
        isTrain = false;
      }

      const hasConnections =
        Array.isArray(resp.connections) && resp.connections.length > 0;

      return (
        <tr key={`day-available-${day.dayNumber}`}>
          <td>{day.dayNumber}</td>
          <td>{formatDateDDMMYYYY(day.date)}</td>
          <td>{day.from || "-"}</td>
          <td>{day.to || "-"}</td>
          <td style={{ textAlign: "center" }}>
            <Tick on={isFlight} />
          </td>
          <td style={{ textAlign: "center" }}>
            <Tick on={isTrain} />
          </td>
          <td style={{ textAlign: "center" }}>
            <Tick on={resp.status === "available"} />
          </td>
          <td style={{ textAlign: "center" }}>
            <Tick on={resp.isDirect === "direct"} />
          </td>
          <td>{isStatusNotAvailableNoSug ? "-" : resp.airline || "-"}</td>
          <td>{isStatusNotAvailableNoSug ? "-" : resp.trainName || "-"}</td>
          <td>
            {isStatusNotAvailableNoSug
              ? "-"
              : resp.amount != null
              ? resp.amount
              : "-"}
          </td>
          <td style={{ textAlign: "center" }}>
            <Tick
              on={!isStatusNotAvailableNoSug && resp.isDirect === "connection"}
            />
          </td>
          <td>
            {!isStatusNotAvailableNoSug &&
            resp.isDirect === "connection" &&
            hasConnections ? (
              <div
                style={{ display: "flex", flexDirection: "column", gap: 2 }}
              >
                {resp.connections.map((c, idx) => (
  <div key={idx} style={{ fontSize: 11, color: "#4b5563" }}>
    <strong>Via:</strong> {c.via || "-"} ·{" "}
    <strong>Layover:</strong> {c.layover || "-"}
    {c.airline && (
      <>
        {" "}
        · <strong>Airline:</strong> {c.airline}
      </>
    )}
    {c.trainName && (
      <>
        {" "}
        · <strong>Train:</strong> {c.trainName}
      </>
    )}
    {c.amount != null && (
      <>
        {" "}
        · <strong>Amount:</strong> {c.amount}
      </>
    )}
  </div>
))}

              </div>
            ) : (
              "-"
            )}
          </td>
        </tr>
      );
    });
  };

  const renderSuggestionRows = (enquiry) => {
    if (!enquiry || !Array.isArray(enquiry.days)) return null;
    const travelDays = enquiry.days.filter((d) => d.type === "travel");

    const allSuggestions = [];
    travelDays.forEach((day) => {
      const resp = day.dayResponse || {};
      if (resp.status !== "not-available") return;
      if (!Array.isArray(day.daySuggestions) || day.daySuggestions.length === 0)
        return;

      day.daySuggestions.forEach((sug, idx) => {
        allSuggestions.push({ day, sug, sugIndex: idx });
      });
    });

    if (!allSuggestions.length) {
      return (
        <tr>
          <td colSpan={13} style={{ fontSize: 12, color: "#6b7280" }}>
            No alternative suggestions recorded.
          </td>
        </tr>
      );
    }

    return allSuggestions.map(({ day, sug, sugIndex }) => {
      const mode = sug.mode || day.mode || null;
      const isFlight = mode === "flight" || mode === "both";
      const isTrain = mode === "train" || mode === "both";

      const hasConnections =
        Array.isArray(sug.connections) && sug.connections.length > 0;

      const realDateStr = formatDateDDMMYYYY(day.date);
      const suggestedDateStr = sug.suggestedDate
        ? formatDateDDMMYYYY(sug.suggestedDate)
        : "-";

      return (
        <tr key={`day-suggestion-${day.dayNumber}-${sugIndex}`}>
          <td>{day.dayNumber}</td>
          <td>
            <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
              <span>
                <strong>Real:</strong> {realDateStr}
              </span>
              <span>
                <strong>Suggested:</strong> {suggestedDateStr}
              </span>
            </div>
          </td>
          <td>{day.from || "-"}</td>
          <td>{day.to || "-"}</td>
          <td style={{ textAlign: "center" }}>
            <Tick on={isFlight} />
          </td>
          <td style={{ textAlign: "center" }}>
            <Tick on={isTrain} />
          </td>
          <td style={{ textAlign: "center" }}>
            <Tick on={true} />
          </td>
          <td style={{ textAlign: "center" }}>
            <Tick on={sug.isDirect === "direct"} />
          </td>
          <td>{sug.airline || "-"}</td>
          <td>{sug.trainName || "-"}</td>
          <td>{sug.amount != null ? sug.amount : "-"}</td>
          <td style={{ textAlign: "center" }}>
            <Tick on={sug.isDirect === "connection"} />
          </td>
          <td>
            {sug.isDirect === "connection" && hasConnections ? (
              <div
                style={{ display: "flex", flexDirection: "column", gap: 2 }}
              >
                {sug.connections.map((c, idx) => (
  <div key={idx} style={{ fontSize: 11, color: "#1e3a8a" }}>
    <strong>Via:</strong> {c.via || "-"} ·{" "}
    <strong>Layover:</strong> {c.layover || "-"}
    {c.airline && (
      <>
        {" "}
        · <strong>Airline:</strong> {c.airline}
      </>
    )}
    {c.trainName && (
      <>
        {" "}
        · <strong>Train:</strong> {c.trainName}
      </>
    )}
    {c.amount != null && (
      <>
        {" "}
        · <strong>Amount:</strong> {c.amount}
      </>
    )}
  </div>
))}

              </div>
            ) : (
              "-"
            )}
          </td>
        </tr>
      );
    });
  };

  if (loading) {
    return <div style={{ padding: 40 }}>Loading...</div>;
  }

  if (role !== "ticketingsales") {
    return null;
  }

  return (
    <>
      <style>{`
        .tp-sales-page {
          min-height: calc(100vh - 160px);
          padding: 32px 16px 40px 16px;
          background:
            radial-gradient(circle at 0% 0%, rgba(56, 189, 248, 0.15), transparent 55%),
            radial-gradient(circle at 100% 0%, rgba(251, 146, 60, 0.12), transparent 60%),
            radial-gradient(circle at 50% 100%, rgba(129, 140, 248, 0.12), transparent 60%),
            #f3f4f6;
          color: #0f172a;
        }

        .tp-sales-inner {
          max-width: 1120px;
          margin: 0 auto;
          display: flex;
          flex-direction: column;
          gap: 22px;
        }

        .tp-sales-header {
          display: flex;
          flex-wrap: wrap;
          gap: 14px;
          justify-content: space-between;
          align-items: center;
        }

        .tp-sales-title {
          font-size: 24px;
          font-weight: 800;
        }

        .tp-sales-title span {
          background: linear-gradient(120deg, #38bdf8, #6366f1, #f97316);
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
        }

        .tp-sales-subtitle {
          font-size: 13px;
          color: #6b7280;
        }

        .tp-sales-profile-card {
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

        .tp-sales-profile-main {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .tp-sales-avatar {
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

        .tp-sales-profile-text {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        .tp-sales-name {
          font-weight: 700;
          font-size: 15px;
        }

        .tp-sales-role-pill {
          font-size: 11px;
          padding: 3px 8px;
          border-radius: 999px;
          text-transform: uppercase;
          letter-spacing: 0.14em;
          background: rgba(15, 23, 42, 0.06);
          color: #111827;
          align-self: flex-start;
        }

        .tp-sales-profile-meta {
          font-size: 12px;
          color: #6b7280;
        }

        .tp-sales-logout-btn {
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

        .tp-sales-card {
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

        .tp-sales-card-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
        }

        .tp-sales-card-title {
          font-size: 15px;
          font-weight: 700;
        }

        .tp-sales-card-sub {
          font-size: 12px;
          color: #6b7280;
        }

        .tp-sales-chip {
          font-size: 11px;
          padding: 4px 10px;
          border-radius: 999px;
          border: 1px solid rgba(148, 163, 184, 0.7);
          background: rgba(248, 250, 252, 0.95);
        }

        .tp-sales-search-row {
          display: flex;
          gap: 8px;
        }

        .tp-sales-search-input {
          flex: 1;
          padding: 7px 10px;
          border-radius: 999px;
          border: 1px solid rgba(209, 213, 219, 0.9);
          font-size: 12px;
          background: rgba(249, 250, 251, 0.96);
        }

        .tp-sales-list {
          margin-top: 8px;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .tp-sales-enquiry-card {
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

        .tp-sales-enquiry-main {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        .tp-sales-enquiry-title {
          font-weight: 600;
          color: #111827;
        }

        .tp-sales-enquiry-sub {
          font-size: 11px;
          color: #6b7280;
        }

        .tp-sales-enquiry-right {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 4px;
        }

        .tp-sales-small-btn {
          padding: 5px 10px;
          border-radius: 999px;
          border: none;
          cursor: pointer;
          font-size: 11px;
          font-weight: 600;
          background: rgba(15, 23, 42, 0.06);
          color: #111827;
        }

        .tp-sales-pagination {
          margin-top: 6px;
          display: flex;
          justify-content: flex-end;
          gap: 6px;
          align-items: center;
          font-size: 11px;
          color: #6b7280;
        }

        .tp-sales-page-btn {
          padding: 4px 8px;
          border-radius: 999px;
          border: 1px solid rgba(209, 213, 219, 0.9);
          background: #ffffff;
          cursor: pointer;
          font-size: 11px;
        }

        .tp-sales-page-btn:disabled {
          opacity: 0.5;
          cursor: default;
        }

        .tp-sales-error {
          margin-top: 4px;
          font-size: 12px;
          color: #b91c1c;
        }

        /* modal */
        .tp-sales-modal-backdrop {
          position: fixed;
          inset: 0;
          background: rgba(15, 23, 42, 0.45);
          backdrop-filter: blur(10px);
          -webkit-backdrop-filter: blur(10px);
          z-index: 50;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 16px;
        }

        .tp-sales-modal {
          max-width: 980px;
          width: 100%;
          max-height: 90vh;
          overflow-y: auto;
          border-radius: 20px;
          background:
            radial-gradient(circle at 0% 0%, rgba(56, 189, 248, 0.18), transparent 55%),
            radial-gradient(circle at 100% 0%, rgba(251, 146, 60, 0.16), transparent 60%),
            rgba(255, 255, 255, 0.96);
          border: 1px solid rgba(148, 163, 184, 0.75);
          box-shadow:
            0 20px 45px rgba(15, 23, 42, 0.25),
            inset 0 0 0 1px rgba(255, 255, 255, 0.8);
          padding: 16px 18px 18px 18px;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .tp-sales-modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
          margin-bottom: 4px;
        }

        .tp-sales-modal-title {
          font-size: 16px;
          font-weight: 700;
        }

        .tp-sales-modal-close {
          border: none;
          border-radius: 999px;
          width: 26px;
          height: 26px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          font-size: 16px;
          background: rgba(15, 23, 42, 0.06);
          color: #111827;
        }

        .tp-sales-modal-summary {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          font-size: 12px;
          color: #4b5563;
        }

        .tp-sales-modal-summary-item {
          padding: 4px 10px;
          border-radius: 999px;
          background: rgba(248, 250, 252, 0.95);
          border: 1px solid rgba(209, 213, 219, 0.9);
        }

        .tp-sales-response-section-title {
          margin-top: 10px;
          font-size: 12px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.12em;
          color: #4b5563;
        }

        .tp-sales-response-table-wrapper {
          margin-top: 4px;
          border-radius: 12px;
          border: 1px solid rgba(209, 213, 219, 0.9);
          background: rgba(249, 250, 251, 0.96);
          overflow: hidden;
        }

        .tp-sales-response-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 12px;
        }

        .tp-sales-response-table thead {
          background: #f9fafb;
        }

        .tp-sales-response-table th,
        .tp-sales-response-table td {
          padding: 6px 8px;
          border-bottom: 1px solid #e5e7eb;
          vertical-align: top;
        }

        .tp-sales-response-table th {
          font-weight: 600;
          color: #4b5563;
          position: sticky;
          top: 0;
          z-index: 1;
        }

        .tp-sales-response-table tbody tr:last-child td {
          border-bottom: none;
        }

        .tp-sales-response-section-suggestions {
          border-color: rgba(59, 130, 246, 0.6);
          background: rgba(239, 246, 255, 0.98);
        }

        @media (max-width: 640px) {
          .tp-sales-search-row {
            flex-direction: column;
          }
        }
      `}</style>

      <section className="tp-sales-page">
        <div className="tp-sales-inner">
          <div className="tp-sales-header">
            <div>
              <h1 className="tp-sales-title">
                <span>Ticketing Sales</span> workspace
              </h1>
              <div className="tp-sales-subtitle">
                View all enquiries where ticketing response is completed.
              </div>
            </div>
          </div>

          <div className="tp-sales-profile-card">
            <div className="tp-sales-profile-main">
              <div className="tp-sales-avatar">S</div>
              <div className="tp-sales-profile-text">
                <span className="tp-sales-name">Trippens Sales</span>
                <span className="tp-sales-role-pill">Ticketing Sales</span>
                <span className="tp-sales-profile-meta">
                  Uses ticketing responses to close sales with clients.
                </span>
              </div>
            </div>

            <button
              type="button"
              className="tp-sales-logout-btn"
              onClick={handleLogout}
            >
              Logout
            </button>
          </div>

          <div className="tp-sales-card">
            <div className="tp-sales-card-header">
              <div>
                <div className="tp-sales-card-title">Responded enquiries</div>
                <div className="tp-sales-card-sub">
                  Only enquiries where ticketing has added a response.
                </div>
              </div>
              <div className="tp-sales-chip">Response ready</div>
            </div>

            <div className="tp-sales-search-row">
              <input
                className="tp-sales-search-input"
                placeholder="Client name..."
                value={searchName}
                onChange={(e) => {
                  setSearchName(e.target.value);
                  setPage(1);
                }}
              />
              <input
                className="tp-sales-search-input"
                placeholder="Client ID..."
                value={searchClientId}
                onChange={(e) => {
                  setSearchClientId(e.target.value);
                  setPage(1);
                }}
              />
              <input
                className="tp-sales-search-input"
                type="date"
                value={searchDate}
                onChange={(e) => {
                  setSearchDate(e.target.value);
                  setPage(1);
                }}
              />
              {/* 🔽 NEW: status filter */}
              <select
                className="tp-sales-search-input"
                value={salesStatusFilter}
                onChange={(e) => {
                  setSalesStatusFilter(e.target.value);
                  setPage(1);
                }}
              >
                <option value="all">All statuses</option>
                <option value="pending">Pending</option>
                <option value="booked">Booked</option>
                <option value="cancel">Cancelled</option>
              </select>
            </div>

            {error && <div className="tp-sales-error">{error}</div>}

            <div className="tp-sales-list">
              {listBusy && (
                <div style={{ fontSize: 12, color: "#6b7280" }}>
                  Loading enquiries...
                </div>
              )}

              {!listBusy &&
                items.map((enq) => {
                  const statusMeta = getClientStatusLabelAndColor(enq);
                  return (
                    <div key={enq._id} className="tp-sales-enquiry-card">
                      <div className="tp-sales-enquiry-main">
                        <span className="tp-sales-enquiry-title">
                          {enq.clientName} ({enq.clientId})
                        </span>
                        <span className="tp-sales-enquiry-sub">
                          Pax: {enq.pax} · Enquiry date:{" "}
                          {formatDateDDMMYYYY(
                            enq.enquiryDate || enq.createdAt
                          )}
                        </span>
                        <span className="tp-sales-enquiry-sub">
                          Executive: {enq.executiveName || "-"} · Ticketing staff:{" "}
                          {enq.ticketingStaffName || "-"}
                        </span>
                      </div>
                      <div className="tp-sales-enquiry-right">
                        <span
                          style={{
                            fontSize: 11,
                            padding: "3px 10px",
                            borderRadius: 999,
                            border: `1px solid ${statusMeta.border}`,
                            background: statusMeta.bg,
                            color: statusMeta.color,
                          }}
                        >
                          {statusMeta.label}
                        </span>
                        <button
                          type="button"
                          className="tp-sales-small-btn"
                          onClick={() => handleViewResponse(enq._id)}
                        >
                          View response
                        </button>
                      </div>
                    </div>
                  );
                })}

              {!listBusy && items.length === 0 && (
                <div style={{ fontSize: 12, color: "#6b7280" }}>
                  No responded enquiries found.
                </div>
              )}
            </div>

            <div className="tp-sales-pagination">
              <button
                className="tp-sales-page-btn"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                Prev
              </button>
              <span>
                Page {page} of {totalPages}
              </span>
              <button
                className="tp-sales-page-btn"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </section>

      {modalOpen && (
        <div className="tp-sales-modal-backdrop" onClick={closeModal}>
          <div className="tp-sales-modal" onClick={(e) => e.stopPropagation()}>
            <div className="tp-sales-modal-header">
              <div>
                <div className="tp-sales-modal-title">
                  Ticketing response report
                </div>
                <div
                  style={{ fontSize: 11, color: "#6b7280", marginTop: 2 }}
                >
                  Detailed ticketing status for this enquiry.
                </div>
              </div>
              <button
                type="button"
                className="tp-sales-modal-close"
                onClick={closeModal}
              >
                ×
              </button>
            </div>

            {modalBusy && (
              <div style={{ fontSize: 12, color: "#6b7280" }}>
                Loading response...
              </div>
            )}

            {modalError && (
              <div style={{ fontSize: 12, color: "#b91c1c" }}>{modalError}</div>
            )}

            {modalEnquiry && !modalBusy && !modalError && (
              <>
                <div className="tp-sales-modal-summary">
                  <div className="tp-sales-modal-summary-item">
                    <strong>Client ID:</strong> {modalEnquiry.clientId}
                  </div>
                  <div className="tp-sales-modal-summary-item">
                    <strong>Client name:</strong> {modalEnquiry.clientName}
                  </div>
                  <div className="tp-sales-modal-summary-item">
                    <strong>Pax:</strong> {modalEnquiry.pax}
                  </div>
                  <div className="tp-sales-modal-summary-item">
                    <strong>Enquiry date:</strong>{" "}
                    {formatDateDDMMYYYY(
                      modalEnquiry.enquiryDate || modalEnquiry.createdAt
                    )}
                  </div>
                  <div className="tp-sales-modal-summary-item">
                    <strong>Urgency:</strong>{" "}
                    {modalEnquiry.urgency === "urgent"
                      ? "Urgent"
                      : "Non urgent"}
                  </div>
                  {/* 🔽 client status pill in summary */}
                  <div className="tp-sales-modal-summary-item">
                    <strong>Client status:</strong>{" "}
                    {getClientStatusLabelAndColor(modalEnquiry).label}
                  </div>
                </div>

                {/* 🔽 STATUS BUTTONS */}
                <div
                  style={{
                    marginTop: 8,
                    display: "flex",
                    flexWrap: "wrap",
                    gap: 8,
                    alignItems: "center",
                  }}
                >
                  <span
                    style={{
                      fontSize: 11,
                      textTransform: "uppercase",
                      letterSpacing: "0.12em",
                      color: "#6b7280",
                    }}
                  >
                    Update client status:
                  </span>
                  <button
                    type="button"
                    className="tp-sales-small-btn"
                    disabled={statusSaving}
                    onClick={() => handleUpdateClientStatus("pending")}
                  >
                    {statusSaving ? "Saving..." : "Mark as Pending"}
                  </button>
                  <button
                    type="button"
                    className="tp-sales-small-btn"
                    disabled={statusSaving}
                    onClick={() => handleUpdateClientStatus("booked")}
                  >
                    {statusSaving ? "Saving..." : "Mark as Booked"}
                  </button>
                  <button
                    type="button"
                    className="tp-sales-small-btn"
                    disabled={statusSaving}
                    onClick={() => handleUpdateClientStatus("cancel")}
                  >
                    {statusSaving ? "Saving..." : "Mark as Cancelled"}
                  </button>
                </div>

                <div className="tp-sales-response-section-title">
                  Real response
                </div>
                <div className="tp-sales-response-table-wrapper">
                  <table className="tp-sales-response-table">
                    <thead>
                      <tr>
                        <th>Day</th>
                        <th>Travel date</th>
                        <th>From</th>
                        <th>To</th>
                        <th>Flight</th>
                        <th>Train</th>
                        <th>Available</th>
                        <th>Direct</th>
                        <th>Airline</th>
                        <th>Train</th>
                        <th>Amount</th>
                        <th>Connection</th>
                        <th>Connection details</th>
                      </tr>
                    </thead>
                    <tbody>{renderAvailableRows(modalEnquiry)}</tbody>
                  </table>
                </div>

                <div
                  className="tp-sales-response-section-title"
                  style={{ marginTop: 16 }}
                >
                  Suggestions (for not-available days)
                </div>
                <div className="tp-sales-response-table-wrapper tp-sales-response-section-suggestions">
                  <table className="tp-sales-response-table">
                    <thead>
                      <tr>
                        <th>Day</th>
                        <th>Travel date</th>
                        <th>From</th>
                        <th>To</th>
                        <th>Flight</th>
                        <th>Train</th>
                        <th>Available</th>
                        <th>Direct</th>
                        <th>Airline</th>
                        <th>Train</th>
                        <th>Amount</th>
                        <th>Connection</th>
                        <th>Connection details</th>
                      </tr>
                    </thead>
                    <tbody>{renderSuggestionRows(modalEnquiry)}</tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default TicketingSalesDashboard;
