


import React, { useEffect, useState } from "react";
import API from "../../api";

const MyEnquiries = ({ onViewEnquiry }) => {
  const [enquiries, setEnquiries] = useState([]);
  const [listBusy, setListBusy] = useState(false);

  // separate search filters
  const [searchName, setSearchName] = useState("");
  const [searchClientId, setSearchClientId] = useState("");
  const [searchDate, setSearchDate] = useState(""); // YYYY-MM-DD
  const [responseFilter, setResponseFilter] = useState("all"); // all | with-response | pending-response

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // ---- View response modal state ----
  const [responseModalOpen, setResponseModalOpen] = useState(false);
  const [responseEnquiry, setResponseEnquiry] = useState(null);
  const [responseLoading, setResponseLoading] = useState(false);
  const [responseError, setResponseError] = useState("");

  const fetchEnquiries = async () => {
    setListBusy(true);
    try {
      const res = await API.get("/executive/enquiries", {
        params: {
          page,
          limit: 4,
          clientName: searchName || undefined,
          clientId: searchClientId || undefined,
          enquiryDate: searchDate || undefined,
          responseStatus:
            responseFilter === "all" ? undefined : responseFilter,
        },
      });

      setEnquiries(res.data.items || []);
      setTotalPages(res.data.totalPages || 1);
    } catch (err) {
      console.error("Fetch enquiries error:", err);
    } finally {
      setListBusy(false);
    }
  };

  useEffect(() => {
    fetchEnquiries();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, searchName, searchClientId, searchDate, responseFilter]);

  const formatDateDDMMYYYY = (value) => {
    if (!value) return "-";
    const d = new Date(value);
    if (isNaN(d.getTime())) return "-";
    const day = String(d.getDate()).padStart(2, "0");
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const year = d.getFullYear();
    return `${day}/${month}/${year}`;
  };

  const Tick = ({ on }) => (
    <span style={{ fontSize: 14, fontWeight: 600 }}>{on ? "✓" : ""}</span>
  );

  const handleViewResponse = async (id) => {
    if (!id) return;
    setResponseModalOpen(true);
    setResponseEnquiry(null);
    setResponseError("");
    setResponseLoading(true);

    try {
      const res = await API.get(`/executive/enquiries/${id}`);
      const data = res.data.enquiry || res.data;
      setResponseEnquiry(data);
    } catch (err) {
      console.error("View response error:", err);
      setResponseError(
        err.response?.data?.message || "Failed to load enquiry response."
      );
    } finally {
      setResponseLoading(false);
    }
  };

  const closeResponseModal = () => {
    setResponseModalOpen(false);
    setResponseEnquiry(null);
    setResponseError("");
  };

  // Build rows for main (real) responses
  const renderAvailableRows = (enquiry) => {
    if (!enquiry || !Array.isArray(enquiry.days)) return null;

    const travelDays = enquiry.days.filter((d) => d.type === "travel");

    // include:
    //  - status === "available"
    //  - OR status === "not-available" and NO suggestions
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

      // For the special "not-available and no suggestions" case,
      // flight/train columns should be blank.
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

  // Build rows for suggestions when status = not-available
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
          {/* Suggestions are "available alternatives" */}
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

  return (
    <>
      {/* Modal-specific styles */}
      <style>{`
        .tp-exec-modal-backdrop {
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

        .tp-exec-modal {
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

        .tp-exec-modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
          margin-bottom: 4px;
        }

        .tp-exec-modal-title {
          font-size: 16px;
          font-weight: 700;
        }

        .tp-exec-modal-close {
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

        .tp-exec-modal-summary {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          font-size: 12px;
          color: #4b5563;
        }

        .tp-exec-modal-summary-item {
          padding: 4px 10px;
          border-radius: 999px;
          background: rgba(248, 250, 252, 0.95);
          border: 1px solid rgba(209, 213, 219, 0.9);
        }

        .tp-exec-response-section-title {
          margin-top: 10px;
          font-size: 12px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.12em;
          color: #4b5563;
        }

        .tp-exec-response-table-wrapper {
          margin-top: 4px;
          border-radius: 12px;
          border: 1px solid rgba(209, 213, 219, 0.9);
          background: rgba(249, 250, 251, 0.96);
          overflow: hidden;
        }

        .tp-exec-response-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 12px;
        }

        .tp-exec-response-table thead {
          background: #f9fafb;
        }

        .tp-exec-response-table th,
        .tp-exec-response-table td {
          padding: 6px 8px;
          border-bottom: 1px solid #e5e7eb;
          vertical-align: top;
        }

        .tp-exec-response-table th {
          font-weight: 600;
          color: #4b5563;
          position: sticky;
          top: 0;
          z-index: 1;
        }

        .tp-exec-response-table tbody tr:last-child td {
          border-bottom: none;
        }

        .tp-exec-response-section-suggestions {
          border-color: rgba(59, 130, 246, 0.6);
          background: rgba(239, 246, 255, 0.98);
        }

        .tp-exec-response-suggestion-title {
          color: #1d4ed8;
        }

        @media (max-width: 768px) {
          .tp-exec-modal {
            max-height: 92vh;
          }
          .tp-exec-response-table {
            font-size: 11px;
          }
          .tp-exec-response-table th,
          .tp-exec-response-table td {
            padding: 5px 6px;
          }
        }
      `}</style>

      {/* MAIN CARD */}
      <div className="tp-exec-card">
        <div className="tp-exec-card-header">
          <div>
            <div className="tp-exec-card-title">My enquiries</div>
            <div className="tp-exec-card-sub">
              Full list of enquiries you have raised.
            </div>
          </div>
          <div className="tp-exec-chip">History</div>
        </div>

        {/* 🔍 Inline search row with 4 fields (responsive) */}
        <div className="tp-exec-search-row">
          <input
            className="tp-exec-search-input"
            placeholder="Client name..."
            value={searchName}
            onChange={(e) => {
              setSearchName(e.target.value);
              setPage(1);
            }}
          />

          <input
            className="tp-exec-search-input"
            placeholder="Client ID..."
            value={searchClientId}
            onChange={(e) => {
              setSearchClientId(e.target.value);
              setPage(1);
            }}
          />

          <input
            className="tp-exec-search-input"
            type="date"
            value={searchDate}
            onChange={(e) => {
              setSearchDate(e.target.value);
              setPage(1);
            }}
          />

          {/* NEW: response status filter */}
          <select
            className="tp-exec-search-input"
            value={responseFilter}
            onChange={(e) => {
              setResponseFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="all">All responses</option>
            <option value="with-response">Response added</option>
            <option value="pending-response">Response pending</option>
          </select>
        </div>

        {/* List – no scroll, full height */}
        <div
          className="tp-exec-list"
          style={{ maxHeight: "none", overflowY: "visible" }}
        >
          {listBusy && (
            <div style={{ fontSize: 12, color: "#6b7280" }}>
              Loading enquiries...
            </div>
          )}

          {!listBusy &&
            enquiries.map((enq) => (
              <div key={enq._id} className="tp-exec-enquiry-card">
                <div className="tp-exec-enquiry-main">
                  <span className="tp-exec-enquiry-title">
                    {enq.clientName} ({enq.clientId})
                  </span>
                  <span className="tp-exec-enquiry-sub">
                    Pax: {enq.pax} · Enquiry date:{" "}
                    {enq.enquiryDate
                      ? new Date(enq.enquiryDate).toISOString().slice(0, 10)
                      : "-"}
                  </span>
                </div>
                <div className="tp-exec-enquiry-right">
                  <span
                    className={
                      "tp-exec-urgency-pill " +
                      (enq.urgency === "urgent"
                        ? "tp-exec-urgency-urgent"
                        : "tp-exec-urgency-normal")
                    }
                  >
                    {enq.urgency === "urgent" ? "Urgent" : "Non urgent"}
                  </span>
                  <div className="tp-exec-enquiry-buttons">
                    <button
                      type="button"
                      className="tp-exec-small-btn"
                      onClick={() => onViewEnquiry(enq._id)}
                    >
                      View
                    </button>
                    <button
                      type="button"
                      className="tp-exec-small-btn"
                      onClick={() => handleViewResponse(enq._id)}
                    >
                      View response
                    </button>
                  </div>
                </div>
              </div>
            ))}

          {!listBusy && enquiries.length === 0 && (
            <div style={{ fontSize: 12, color: "#6b7280" }}>
              No enquiries found.
            </div>
          )}
        </div>

        <div className="tp-exec-pagination">
          <button
            className="tp-exec-page-btn"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
          >
            Prev
          </button>
          <span>
            Page {page} of {totalPages}
          </span>
          <button
            className="tp-exec-page-btn"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </button>
        </div>
      </div>

      {/* RESPONSE MODAL */}
      {responseModalOpen && (
        <div className="tp-exec-modal-backdrop" onClick={closeResponseModal}>
          <div className="tp-exec-modal" onClick={(e) => e.stopPropagation()}>
            <div className="tp-exec-modal-header">
              <div>
                <div className="tp-exec-modal-title">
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
                className="tp-exec-modal-close"
                onClick={closeResponseModal}
              >
                ×
              </button>
            </div>

            {responseLoading && (
              <div style={{ fontSize: 12, color: "#6b7280" }}>
                Loading response...
              </div>
            )}

            {responseError && (
              <div style={{ fontSize: 12, color: "#b91c1c" }}>
                {responseError}
              </div>
            )}

            {responseEnquiry && !responseLoading && !responseError && (
              <>
                {/* Top summary */}
                <div className="tp-exec-modal-summary">
                  <div className="tp-exec-modal-summary-item">
                    <strong>Client ID:</strong> {responseEnquiry.clientId}
                  </div>
                  <div className="tp-exec-modal-summary-item">
                    <strong>Client name:</strong> {responseEnquiry.clientName}
                  </div>
                  <div className="tp-exec-modal-summary-item">
                    <strong>Pax:</strong> {responseEnquiry.pax}
                  </div>
                  <div className="tp-exec-modal-summary-item">
                    <strong>Enquiry date:</strong>{" "}
                    {formatDateDDMMYYYY(
                      responseEnquiry.enquiryDate ||
                        responseEnquiry.createdAt
                    )}
                  </div>
                  <div className="tp-exec-modal-summary-item">
                    <strong>Urgency:</strong>{" "}
                    {responseEnquiry.urgency === "urgent"
                      ? "Urgent"
                      : "Non urgent"}
                  </div>
                </div>

                {/* Available (real) responses */}
                <div className="tp-exec-response-section-title">
                  Real response
                </div>
                <div className="tp-exec-response-table-wrapper">
                  <table className="tp-exec-response-table">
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
                    <tbody>{renderAvailableRows(responseEnquiry)}</tbody>
                  </table>
                </div>

                {/* Suggestions for not-available */}
                <div
                  className="tp-exec-response-section-title tp-exec-response-suggestion-title"
                  style={{ marginTop: 16 }}
                >
                  Suggestions (for not-available days)
                </div>
                <div className="tp-exec-response-table-wrapper tp-exec-response-section-suggestions">
                  <table className="tp-exec-response-table">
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
                    <tbody>{renderSuggestionRows(responseEnquiry)}</tbody>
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

export default MyEnquiries;
