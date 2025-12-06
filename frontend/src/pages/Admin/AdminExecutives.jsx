// src/pages/AdminExecutives.jsx
import React, { useEffect, useState } from "react";
import API from "../../api";

const AdminExecutives = () => {
  const [execName, setExecName] = useState("");
  const [execUsername, setExecUsername] = useState("");
  const [execPassword, setExecPassword] = useState("");
  const [executives, setExecutives] = useState([]);
  const [execPage, setExecPage] = useState(1);
  const [execTotalPages, setExecTotalPages] = useState(1);
  const [execSearch, setExecSearch] = useState("");

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const fetchExecutives = async () => {
    try {
      const res = await API.get("/admin/executives", {
        params: {
          page: execPage,
          limit: 4,
          search: execSearch,
        },
      });
      setExecutives(res.data.items || []);
      setExecTotalPages(res.data.totalPages || 1);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchExecutives();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [execPage, execSearch]);

  const handleCreateExecutive = async (e) => {
    e.preventDefault();
    if (!execName || !execUsername || !execPassword) return;

    setBusy(true);
    setError("");
    try {
      await API.post("/admin/executives", {
        name: execName,
        username: execUsername,
        password: execPassword,
      });
      setExecName("");
      setExecUsername("");
      setExecPassword("");
      setExecPage(1);
      fetchExecutives();
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Failed to create executive");
    } finally {
      setBusy(false);
    }
  };

  const toggleExecStatus = async (id, current) => {
    try {
      await API.patch(`/admin/executives/${id}/status`, {
        isActive: !current,
      });
      fetchExecutives();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="tp-admin-card">
      <div className="tp-admin-card-header">
        <div>
          <div className="tp-admin-card-title">Executives</div>
          <div className="tp-admin-card-sub">
            Create and manage enquiry-raising executives.
          </div>
        </div>
        <div className="tp-admin-chip">Exec control</div>
      </div>

      {error && <div className="tp-admin-error">{error}</div>}

      <form className="tp-admin-form" onSubmit={handleCreateExecutive}>
        <div className="tp-admin-form-row">
          <input
            className="tp-admin-input"
            placeholder="Executive name"
            value={execName}
            onChange={(e) => setExecName(e.target.value)}
          />
          <input
            className="tp-admin-input"
            placeholder="Executive username"
            value={execUsername}
            onChange={(e) => setExecUsername(e.target.value)}
          />
          <input
            className="tp-admin-input"
            type="password"
            placeholder="password"
            value={execPassword}
            onChange={(e) => setExecPassword(e.target.value)}
          />
          <button className="tp-admin-small-btn" type="submit" disabled={busy}>
            {busy ? "Saving..." : "Create"}
          </button>
        </div>
      </form>

      <div className="tp-admin-search">
        <input
          className="tp-admin-search-input"
          placeholder="Search executives by name..."
          value={execSearch}
          onChange={(e) => {
            setExecSearch(e.target.value);
            setExecPage(1);
          }}
        />
      </div>

      <div className="tp-admin-list">
        {executives.map((exec) => (
          <div key={exec._id} className="tp-admin-item-card">
            <div className="tp-admin-item-main">
              <span className="tp-admin-item-name">
                {exec.name || exec.username}
              </span>
              <span className="tp-admin-item-username">{exec.username}</span>
            </div>
            <div className="tp-admin-item-right">
              <span
                className={
                  "tp-status-pill " +
                  (exec.isActive ? "tp-status-active" : "tp-status-inactive")
                }
              >
                {exec.isActive ? "Active" : "Inactive"}
              </span>
              <button
                className="tp-toggle-btn"
                onClick={() => toggleExecStatus(exec._id, exec.isActive)}
              >
                {exec.isActive ? "Make inactive" : "Make active"}
              </button>
            </div>
          </div>
        ))}

        {executives.length === 0 && (
          <div style={{ fontSize: 12, color: "#6b7280" }}>
            No executives found.
          </div>
        )}
      </div>

      <div className="tp-admin-pagination">
        <button
          className="tp-page-btn"
          disabled={execPage <= 1}
          onClick={() => setExecPage((p) => p - 1)}
        >
          Prev
        </button>
        <span>
          Page {execPage} of {execTotalPages}
        </span>
        <button
          className="tp-page-btn"
          disabled={execPage >= execTotalPages}
          onClick={() => setExecPage((p) => p + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
};

export default AdminExecutives;
