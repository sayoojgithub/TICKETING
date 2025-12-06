// src/pages/Admin/AdminEnquiries.jsx (or wherever you keep admin pages)
import React, { useEffect, useState } from "react";
import API from "../../api";

const AdminEnquiries = () => {
  const [items, setItems] = useState([]);
  const [listBusy, setListBusy] = useState(false);

  const [clientId, setClientId] = useState("");
  const [clientName, setClientName] = useState("");
  const [executiveName, setExecutiveName] = useState("");
  const [staffName, setStaffName] = useState("");
  const [enquiryDate, setEnquiryDate] = useState("");
  const [responseStatus, setResponseStatus] = useState("all"); // all | responded | pending

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [downloadBusy, setDownloadBusy] = useState(false);
  const [error, setError] = useState("");

  const formatDateDDMMYYYY = (value) => {
    if (!value) return "-";
    const d = new Date(value);
    if (isNaN(d.getTime())) return "-";
    const day = String(d.getDate()).padStart(2, "0");
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const year = d.getFullYear();
    return `${day}/${month}/${year}`;
  };

  const fetchEnquiries = async () => {
    setListBusy(true);
    setError("");
    try {
      const res = await API.get("/admin/enquiries", {
        params: {
          page,
          limit: 10,
          clientId: clientId || undefined,
          clientName: clientName || undefined,
          executiveName: executiveName || undefined,
          staffName: staffName || undefined,
          enquiryDate: enquiryDate || undefined,
          responseStatus:
            responseStatus === "all" ? undefined : responseStatus,
        },
      });

      setItems(res.data.items || []);
      setTotalPages(res.data.totalPages || 1);
    } catch (err) {
      console.error("Admin enquiries list error:", err);
      setError(
        err.response?.data?.message || "Failed to load enquiries list."
      );
    } finally {
      setListBusy(false);
    }
  };

  useEffect(() => {
    fetchEnquiries();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, clientId, clientName, executiveName, staffName, enquiryDate, responseStatus]);

  const handleDownloadPdf = async () => {
    setDownloadBusy(true);
    try {
      const res = await API.get("/admin/enquiries/export", {
        params: {
          clientId: clientId || undefined,
          clientName: clientName || undefined,
          executiveName: executiveName || undefined,
          staffName: staffName || undefined,
          enquiryDate: enquiryDate || undefined,
          responseStatus:
            responseStatus === "all" ? undefined : responseStatus,
        },
        responseType: "blob",
      });

      const blob = new Blob([res.data], { type: "application/pdf" });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "enquiries-report.pdf";
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Admin enquiries export error:", err);
      setError(
        err.response?.data?.message || "Failed to download enquiries report."
      );
    } finally {
      setDownloadBusy(false);
    }
  };

  const renderResponseStatus = (flag) =>
    flag ? "Response received" : "Pending";

  return (
    <div className="tp-admin-card">
      <div className="tp-admin-card-header">
        <div>
          <div className="tp-admin-card-title">Enquiries</div>
          <div className="tp-admin-card-sub">
            View all enquiries with executive & ticketing assignments.
          </div>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <div className="tp-admin-chip">Enquiry overview</div>
          <button
            type="button"
            className="tp-admin-small-btn"
            onClick={handleDownloadPdf}
            disabled={downloadBusy || listBusy}
          >
            {downloadBusy ? "Downloading..." : "Download PDF"}
          </button>
        </div>
      </div>

      {/* Filters row */}
      <div
        className="tp-admin-form"
        style={{ marginTop: 8, borderTop: "1px solid #e5e7eb", paddingTop: 8 }}
      >
        <div className="tp-admin-form-row">
          <input
            className="tp-admin-input"
            placeholder="Client ID"
            value={clientId}
            onChange={(e) => {
              setClientId(e.target.value);
              setPage(1);
            }}
          />
          <input
            className="tp-admin-input"
            placeholder="Client name"
            value={clientName}
            onChange={(e) => {
              setClientName(e.target.value);
              setPage(1);
            }}
          />
        </div>

        <div className="tp-admin-form-row">
          <input
            className="tp-admin-input"
            placeholder="Executive name"
            value={executiveName}
            onChange={(e) => {
              setExecutiveName(e.target.value);
              setPage(1);
            }}
          />
          <input
            className="tp-admin-input"
            placeholder="Ticketing staff name"
            value={staffName}
            onChange={(e) => {
              setStaffName(e.target.value);
              setPage(1);
            }}
          />
        </div>

        <div className="tp-admin-form-row">
          <input
            className="tp-admin-input"
            type="date"
            value={enquiryDate}
            onChange={(e) => {
              setEnquiryDate(e.target.value);
              setPage(1);
            }}
          />
          <select
            className="tp-admin-input"
            value={responseStatus}
            onChange={(e) => {
              setResponseStatus(e.target.value);
              setPage(1);
            }}
          >
            <option value="all">All response status</option>
            <option value="responded">Response received</option>
            <option value="pending">Pending</option>
          </select>
        </div>
      </div>

      {error && (
        <div className="tp-admin-error" style={{ marginTop: 4 }}>
          {error}
        </div>
      )}

      {/* List */}
      <div className="tp-admin-list" style={{ maxHeight: "none", overflowY: "visible" }}>
        {listBusy && (
          <div style={{ fontSize: 12, color: "#6b7280" }}>
            Loading enquiries...
          </div>
        )}

        {!listBusy &&
          items.map((enq) => (
            <div key={enq._id} className="tp-admin-item-card">
              <div className="tp-admin-item-main">
                <span className="tp-admin-item-name">
                  {enq.clientName} ({enq.clientId})
                </span>
                <span className="tp-admin-item-username">
                  Executive: {enq.executiveName || "-"} · Ticketing staff:{" "}
                  {enq.ticketingStaffName || "-"}
                </span>
                <span
                  className="tp-admin-item-username"
                  style={{ fontSize: 11 }}
                >
                  Enquiry date: {formatDateDDMMYYYY(enq.enquiryDate)} · Created:{" "}
                  {formatDateDDMMYYYY(enq.createdAt)}
                </span>
              </div>
              <div className="tp-admin-item-right">
                <span
                  className={
                    "tp-status-pill " +
                    (enq.enquiryResponseStatus
                      ? "tp-status-active"
                      : "tp-status-inactive")
                  }
                >
                  {renderResponseStatus(enq.enquiryResponseStatus)}
                </span>
              </div>
            </div>
          ))}

        {!listBusy && items.length === 0 && (
          <div style={{ fontSize: 12, color: "#6b7280" }}>
            No enquiries found for the selected filters.
          </div>
        )}
      </div>

      {/* Pagination */}
      <div className="tp-admin-pagination">
        <button
          className="tp-page-btn"
          disabled={page <= 1}
          onClick={() => setPage((p) => p - 1)}
        >
          Prev
        </button>
        <span>
          Page {page} of {totalPages}
        </span>
        <button
          className="tp-page-btn"
          disabled={page >= totalPages}
          onClick={() => setPage((p) => p + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
};

export default AdminEnquiries;
