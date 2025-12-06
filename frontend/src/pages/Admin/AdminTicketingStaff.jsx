// src/pages/AdminTicketingStaff.jsx
import React, { useEffect, useState } from "react";
import API from "../../api";

const AdminTicketingStaff = () => {
  const [staffName, setStaffName] = useState("");
  const [staffUsername, setStaffUsername] = useState("");
  const [staffPassword, setStaffPassword] = useState("");
  const [staffList, setStaffList] = useState([]);
  const [staffPage, setStaffPage] = useState(1);
  const [staffTotalPages, setStaffTotalPages] = useState(1);
  const [staffSearch, setStaffSearch] = useState("");

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const fetchStaff = async () => {
    try {
      const res = await API.get("/admin/ticketing-staff", {
        params: {
          page: staffPage,
          limit: 4,
          search: staffSearch,
        },
      });
      setStaffList(res.data.items || []);
      setStaffTotalPages(res.data.totalPages || 1);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchStaff();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [staffPage, staffSearch]);

  const handleCreateStaff = async (e) => {
    e.preventDefault();
    if (!staffName || !staffUsername || !staffPassword) return;

    setBusy(true);
    setError("");
    try {
      await API.post("/admin/ticketing-staff", {
        name: staffName,
        username: staffUsername,
        password: staffPassword,
      });
      setStaffName("");
      setStaffUsername("");
      setStaffPassword("");
      setStaffPage(1);
      fetchStaff();
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.message || "Failed to create ticketing staff"
      );
    } finally {
      setBusy(false);
    }
  };

  const toggleStaffStatus = async (id, current) => {
    try {
      await API.patch(`/admin/ticketing-staff/${id}/status`, {
        isActive: !current,
      });
      fetchStaff();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="tp-admin-card">
      <div className="tp-admin-card-header">
        <div>
          <div className="tp-admin-card-title">Ticketing staff</div>
          <div className="tp-admin-card-sub">
            Control staff who update fares and statuses.
          </div>
        </div>
        <div className="tp-admin-chip">Ticketing control</div>
      </div>

      {error && <div className="tp-admin-error">{error}</div>}

      <form className="tp-admin-form" onSubmit={handleCreateStaff}>
        <div className="tp-admin-form-row">
          <input
            className="tp-admin-input"
            placeholder="Staff name"
            value={staffName}
            onChange={(e) => setStaffName(e.target.value)}
          />
          <input
            className="tp-admin-input"
            placeholder="Staff username"
            value={staffUsername}
            onChange={(e) => setStaffUsername(e.target.value)}
          />
          <input
            className="tp-admin-input"
            type="password"
            placeholder="password"
            value={staffPassword}
            onChange={(e) => setStaffPassword(e.target.value)}
          />
          <button className="tp-admin-small-btn" type="submit" disabled={busy}>
            {busy ? "Saving..." : "Create"}
          </button>
        </div>
      </form>

      <div className="tp-admin-search">
        <input
          className="tp-admin-search-input"
          placeholder="Search ticketing staff by name..."
          value={staffSearch}
          onChange={(e) => {
            setStaffSearch(e.target.value);
            setStaffPage(1);
          }}
        />
      </div>

      <div className="tp-admin-list">
        {staffList.map((staff) => (
          <div key={staff._id} className="tp-admin-item-card">
            <div className="tp-admin-item-main">
              <span className="tp-admin-item-name">
                {staff.name || staff.username}
              </span>
              <span className="tp-admin-item-username">
                {staff.username}
              </span>
            </div>
            <div className="tp-admin-item-right">
              <span
                className={
                  "tp-status-pill " +
                  (staff.isActive ? "tp-status-active" : "tp-status-inactive")
                }
              >
                {staff.isActive ? "Active" : "Inactive"}
              </span>
              <button
                className="tp-toggle-btn"
                onClick={() => toggleStaffStatus(staff._id, staff.isActive)}
              >
                {staff.isActive ? "Make inactive" : "Make active"}
              </button>
            </div>
          </div>
        ))}

        {staffList.length === 0 && (
          <div style={{ fontSize: 12, color: "#6b7280" }}>
            No ticketing staff found.
          </div>
        )}
      </div>

      <div className="tp-admin-pagination">
        <button
          className="tp-page-btn"
          disabled={staffPage <= 1}
          onClick={() => setStaffPage((p) => p - 1)}
        >
          Prev
        </button>
        <span>
          Page {staffPage} of {staffTotalPages}
        </span>
        <button
          className="tp-page-btn"
          disabled={staffPage >= staffTotalPages}
          onClick={() => setStaffPage((p) => p + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
};

export default AdminTicketingStaff;
