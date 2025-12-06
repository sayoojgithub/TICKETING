// src/pages/ticketing/AssignedEnquiries.jsx
import React, { useEffect, useState } from "react";
import API from "../../api";

const AssignedEnquiries = ({ onOpenDetails }) => {
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // pagination
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // filters
  const [searchClientName, setSearchClientName] = useState("");
  const [searchClientId, setSearchClientId] = useState("");
  const [searchDate, setSearchDate] = useState(""); // YYYY-MM-DD
  const [searchExecutiveName, setSearchExecutiveName] = useState("");

  const fetchAssigned = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await API.get("/ticketing/enquiries/assigned", {
        params: {
          page,
          limit: 4,
          clientName: searchClientName || undefined,
          clientId: searchClientId || undefined,
          enquiryDate: searchDate || undefined,
          executiveName: searchExecutiveName || undefined,
        },
      });

      const items = res.data.items || [];
      const totalPagesFromApi = res.data.totalPages || 1;

      // extra safety: urgent first on frontend too
      items.sort((a, b) => {
        const ua = a.urgency === "urgent" ? 1 : 0;
        const ub = b.urgency === "urgent" ? 1 : 0;
        if (ua !== ub) return ub - ua; // urgent first
        return new Date(b.createdAt) - new Date(a.createdAt);
      });

      setEnquiries(items);
      setTotalPages(totalPagesFromApi);
    } catch (err) {
      console.error("Assigned enquiries error:", err);
      setError(
        err.response?.data?.message || "Failed to load assigned enquiries."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAssigned();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, searchClientName, searchClientId, searchDate, searchExecutiveName]);

  const formatDate = (d) => {
    if (!d) return "-";
    const date = new Date(d);
    if (isNaN(date.getTime())) return "-";
    return date.toISOString().slice(0, 10);
  };

  return (
    <div className="tp-exec-card">
      <div className="tp-exec-card-header">
        <div>
          <div className="tp-exec-card-title">Assigned enquiries</div>
          <div className="tp-exec-card-sub">
            These enquiries are assigned to you by executives for ticketing.
          </div>
        </div>
      </div>

      {/* 🔍 Inline search row with 4 fields (same pattern as MyEnquiries) */}
      <div className="tp-exec-search-row">
        <input
          className="tp-exec-search-input"
          placeholder="Client name..."
          value={searchClientName}
          onChange={(e) => {
            setSearchClientName(e.target.value);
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

        <input
          className="tp-exec-search-input"
          placeholder="Executive name..."
          value={searchExecutiveName}
          onChange={(e) => {
            setSearchExecutiveName(e.target.value);
            setPage(1);
          }}
        />
      </div>

      {loading ? (
        <div className="tp-exec-loading">Loading enquiries...</div>
      ) : error ? (
        <div className="tp-exec-error">{error}</div>
      ) : enquiries.length === 0 ? (
        <div className="tp-exec-empty">No enquiries assigned yet.</div>
      ) : (
        <>
          <div className="tp-exec-list">
            {enquiries.map((eq) => (
              <div key={eq._id} className="tp-exec-enquiry-card">
                <div className="tp-exec-enquiry-main">
                  <div className="tp-exec-enquiry-title">
                    {eq.clientName} ({eq.clientId})
                  </div>
                  <div className="tp-exec-enquiry-sub">
                    Pax: {eq.pax} · Enquiry date: {formatDate(eq.enquiryDate)} ·{" "}
                    Days: {Array.isArray(eq.days) ? eq.days.length : 0} ·
                    {" Executive: "}
                    {eq.executive?.name || eq.executive?.username || "-"}
                  </div>
                </div>

                <div className="tp-exec-enquiry-right">
                  <span
                    className={
                      "tp-exec-urgency-pill " +
                      (eq.urgency === "urgent"
                        ? "tp-exec-urgency-urgent"
                        : "tp-exec-urgency-normal")
                    }
                  >
                    {eq.urgency === "urgent" ? "Urgent" : "Non urgent"}
                  </span>
                  <button
                    type="button"
                    className="tp-exec-small-btn"
                    onClick={() => onOpenDetails(eq._id)}
                  >
                    View
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination (4 per page) – same styling pattern as MyEnquiries */}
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
        </>
      )}
    </div>
  );
};

export default AssignedEnquiries;
