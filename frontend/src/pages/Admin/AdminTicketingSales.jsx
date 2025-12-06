// src/pages/AdminTicketingSales.jsx
import React, { useEffect, useState } from "react";
import API from "../../api";

const AdminTicketingSales = () => {
  const [salesName, setSalesName] = useState("");
  const [salesUsername, setSalesUsername] = useState("");
  const [salesPassword, setSalesPassword] = useState("");
  const [salesList, setSalesList] = useState([]);
  const [salesPage, setSalesPage] = useState(1);
  const [salesTotalPages, setSalesTotalPages] = useState(1);
  const [salesSearch, setSalesSearch] = useState("");

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const fetchSales = async () => {
    try {
      const res = await API.get("/admin/ticketing-sales", {
        params: {
          page: salesPage,
          limit: 4,
          search: salesSearch,
        },
      });
      setSalesList(res.data.items || []);
      setSalesTotalPages(res.data.totalPages || 1);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchSales();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [salesPage, salesSearch]);

  const handleCreateSales = async (e) => {
    e.preventDefault();
    if (!salesName || !salesUsername || !salesPassword) return;

    setBusy(true);
    setError("");
    try {
      await API.post("/admin/ticketing-sales", {
        name: salesName,
        username: salesUsername,
        password: salesPassword,
      });

      setSalesName("");
      setSalesUsername("");
      setSalesPassword("");
      setSalesPage(1);
      fetchSales();
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.message ||
          "Failed to create ticketing sales person"
      );
    } finally {
      setBusy(false);
    }
  };

  const toggleSalesStatus = async (id, current) => {
    try {
      await API.patch(`/admin/ticketing-sales/${id}/status`, {
        isActive: !current,
      });
      fetchSales();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="tp-admin-card">
      <div className="tp-admin-card-header">
        <div>
          <div className="tp-admin-card-title">Ticketing sales</div>
          <div className="tp-admin-card-sub">
            Manage ticketing sales persons who handle bookings / sales.
          </div>
        </div>
        <div className="tp-admin-chip">Sales control</div>
      </div>

      {error && <div className="tp-admin-error">{error}</div>}

      {/* Create form */}
      <form className="tp-admin-form" onSubmit={handleCreateSales}>
        <div className="tp-admin-form-row">
          <input
            className="tp-admin-input"
            placeholder="Sales person name"
            value={salesName}
            onChange={(e) => setSalesName(e.target.value)}
          />
          <input
            className="tp-admin-input"
            placeholder="Sales person username"
            value={salesUsername}
            onChange={(e) => setSalesUsername(e.target.value)}
          />
          <input
            className="tp-admin-input"
            type="password"
            placeholder="password"
            value={salesPassword}
            onChange={(e) => setSalesPassword(e.target.value)}
          />
          <button className="tp-admin-small-btn" type="submit" disabled={busy}>
            {busy ? "Saving..." : "Create"}
          </button>
        </div>
      </form>

      {/* Search */}
      <div className="tp-admin-search">
        <input
          className="tp-admin-search-input"
          placeholder="Search ticketing sales by name..."
          value={salesSearch}
          onChange={(e) => {
            setSalesSearch(e.target.value);
            setSalesPage(1);
          }}
        />
      </div>

      {/* List */}
      <div className="tp-admin-list">
        {salesList.map((sales) => (
          <div key={sales._id} className="tp-admin-item-card">
            <div className="tp-admin-item-main">
              <span className="tp-admin-item-name">
                {sales.name || sales.username}
              </span>
              <span className="tp-admin-item-username">
                {sales.username}
              </span>
            </div>
            <div className="tp-admin-item-right">
              <span
                className={
                  "tp-status-pill " +
                  (sales.isActive ? "tp-status-active" : "tp-status-inactive")
                }
              >
                {sales.isActive ? "Active" : "Inactive"}
              </span>
              <button
                className="tp-toggle-btn"
                onClick={() => toggleSalesStatus(sales._id, sales.isActive)}
              >
                {sales.isActive ? "Make inactive" : "Make active"}
              </button>
            </div>
          </div>
        ))}

        {salesList.length === 0 && (
          <div style={{ fontSize: 12, color: "#6b7280" }}>
            No ticketing sales persons found.
          </div>
        )}
      </div>

      {/* Pagination */}
      <div className="tp-admin-pagination">
        <button
          className="tp-page-btn"
          disabled={salesPage <= 1}
          onClick={() => setSalesPage((p) => p - 1)}
        >
          Prev
        </button>
        <span>
          Page {salesPage} of {salesTotalPages}
        </span>
        <button
          className="tp-page-btn"
          disabled={salesPage >= salesTotalPages}
          onClick={() => setSalesPage((p) => p + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
};

export default AdminTicketingSales;
