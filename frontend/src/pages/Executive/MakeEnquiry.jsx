import React, { useEffect, useState } from "react";
import API from "../../api";

const MakeEnquiry = ({ selectedEnquiryId, onClearSelectedEnquiry }) => {
  const today = new Date().toISOString().slice(0, 10);

  // ---- Enquiry form state ----
  const [clientId, setClientId] = useState("");
  const [clientName, setClientName] = useState("");
  const [pax, setPax] = useState("");

  const [enquiryDate, setEnquiryDate] = useState(today); // readonly in UI

  const [days, setDays] = useState([
    {
      key: 1,
      dayNumber: 1,
      date: today,
      tripType: "travel", // "travel" | "tour"
      from: "",
      to: "",
      mode: "flight", // "train" | "flight" | "both"
    },
  ]);

  const [urgency, setUrgency] = useState("non-urgent"); // "urgent" | "non-urgent"

  const [formBusy, setFormBusy] = useState(false);
  const [formError, setFormError] = useState("");
  const [formSuccess, setFormSuccess] = useState("");

  // Helper: add N days to a base date string
  const addNDays = (baseDateStr, n) => {
    const d = new Date(baseDateStr);
    if (isNaN(d.getTime())) return today;
    d.setDate(d.getDate() + n);
    return d.toISOString().slice(0, 10);
  };

  const addOneDay = (dateStr) => addNDays(dateStr, 1);

  const handleAddDay = () => {
    const last = days[days.length - 1];
    const nextDayNumber = last.dayNumber + 1;
    const nextDate = addOneDay(last.date || today);

    setDays((prev) => [
      ...prev,
      {
        key: Date.now(),
        dayNumber: nextDayNumber,
        date: nextDate,
        tripType: "travel",
        from: "",
        to: "",
        mode: "flight",
      },
    ]);
  };

  const handleRemoveLastDay = () => {
    setDays((prev) => {
      if (prev.length <= 1) return prev; // don't remove day 1
      return prev.slice(0, -1);
    });
  };

  const handleDayChange = (index, field, value) => {
    setDays((prev) => {
      const copy = [...prev];
      copy[index] = { ...copy[index], [field]: value };
      return copy;
    });
  };

  // Special handler for Day 1 date change: recompute all dates in sequence
  const handleDay1DateChange = (value) => {
    setDays((prev) =>
      prev.map((d, idx) => ({
        ...d,
        date: addNDays(value, idx),
      }))
    );
  };

  // ---- Load enquiry into form when selectedEnquiryId changes ----
  useEffect(() => {
    const loadEnquiry = async () => {
      if (!selectedEnquiryId) return;

      try {
        const res = await API.get(`/executive/enquiries/${selectedEnquiryId}`);
        const data = res.data.enquiry || res.data;

        setClientId(data.clientId || "");
        setClientName(data.clientName || "");
        setPax(data.pax != null ? String(data.pax) : "");

        const eqDate = data.enquiryDate
          ? new Date(data.enquiryDate).toISOString().slice(0, 10)
          : today;
        setEnquiryDate(eqDate);

        setUrgency(data.urgency || "non-urgent");

        if (Array.isArray(data.days) && data.days.length) {
          setDays(
            data.days.map((d, idx) => ({
              key: Date.now() + idx,
              dayNumber: d.dayNumber || idx + 1,
              date: d.date
                ? new Date(d.date).toISOString().slice(0, 10)
                : eqDate,
              tripType: d.type || "travel",
              from: d.from || "",
              to: d.to || "",
              mode: d.mode || "flight",
            }))
          );
        } else {
          setDays([
            {
              key: Date.now(),
              dayNumber: 1,
              date: eqDate,
              tripType: "travel",
              from: "",
              to: "",
              mode: "flight",
            },
          ]);
        }
      } catch (err) {
        console.error("View enquiry error:", err);
      }
    };

    loadEnquiry();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedEnquiryId]);

  // ---- Submit enquiry ----
  const handleSubmitEnquiry = async (e) => {
    e.preventDefault();
    setFormError("");
    setFormSuccess("");

    if (!clientId || !clientName || !pax) {
      setFormError("Please fill client ID, client name and pax.");
      return;
    }

    if (!days.length) {
      setFormError("Please add at least one day.");
      return;
    }
    for (const d of days) {
      if (d.tripType === "travel") {
        if (!d.from || !d.to || !d.mode) {
          setFormError(
            `Please fill From, To and Mode for Day ${d.dayNumber} (travel).`
          );
          return;
        }
      }
    }

    setFormBusy(true);
    try {
      const payload = {
        clientId,
        clientName,
        pax: Number(pax),
        enquiryDate,
        urgency,
        days: days.map((d) => ({
          dayNumber: d.dayNumber,
          date: d.date,
          type: d.tripType,
          from: d.tripType === "travel" ? d.from : null,
          to: d.tripType === "travel" ? d.to : null,
          mode: d.tripType === "travel" ? d.mode : null,
        })),
      };

      const res = await API.post("/executive/enquiries", payload);
      console.log("Enquiry created:", res.data);

      setFormSuccess("Enquiry submitted successfully.");
      resetForm();
    } catch (err) {
      console.error("Create enquiry error:", err);
      setFormError(err.response?.data?.message || "Failed to submit enquiry.");
    } finally {
      setFormBusy(false);
    }
  };
  const resetForm = () => {
    setClientId("");
    setClientName("");
    setPax("");
    setUrgency("non-urgent");
    setEnquiryDate(today);
    setDays([
      {
        key: Date.now(),
        dayNumber: 1,
        date: today,
        tripType: "travel",
        from: "",
        to: "",
        mode: "flight",
      },
    ]);
    setFormError("");
    setFormSuccess("");
  };

  const handleClear = () => {
    resetForm();
    if (onClearSelectedEnquiry) {
    onClearSelectedEnquiry();   // 👈 tells parent to set selectedEnquiryId = null
  }
  };

  return (
    <div className="tp-exec-card">
      <div className="tp-exec-card-header">
        <div>
          <div className="tp-exec-card-title">Create enquiry</div>
          <div className="tp-exec-card-sub">
            Enter client details and day-wise travel or tour plan.
          </div>
        </div>

        <div className="tp-exec-header-actions">
          {/* <div className="tp-exec-chip">New enquiry</div> */}
          <button
            type="button"
            onClick={handleClear}
            title="Clear enquiry"
            style={{
              background: "#f7f7f7",
              border: "1px solid #ddd",
              color: "#333",
              width: "28px",
              height: "28px",
              borderRadius: "6px",
              cursor: "pointer",
              fontWeight: "bold",
              fontSize: "16px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: 0,
              lineHeight: 1,
              transition: "all 0.2s ease",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "#ececec";
              e.currentTarget.style.borderColor = "#ccc";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "#f7f7f7";
              e.currentTarget.style.borderColor = "#ddd";
            }}
          >
            ×
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmitEnquiry}>
        <div className="tp-exec-form-grid">
          <div className="tp-exec-form-field">
            <label className="tp-exec-label">Client ID</label>
            <input
              className="tp-exec-input"
              value={clientId}
              onChange={(e) => setClientId(e.target.value)}
              placeholder="Enter client ID"
            />
          </div>

          <div className="tp-exec-form-field">
            <label className="tp-exec-label">Client name</label>
            <input
              className="tp-exec-input"
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              placeholder="Enter client name"
            />
          </div>

          <div className="tp-exec-form-field">
            <label className="tp-exec-label">Pax</label>
            <input
              className="tp-exec-input"
              type="number"
              min="1"
              value={pax}
              onChange={(e) => setPax(e.target.value)}
              placeholder="No. of passengers"
            />
          </div>

          <div className="tp-exec-form-field">
            <label className="tp-exec-label">Enquiry date</label>
            <input
              className="tp-exec-input"
              type="date"
              value={enquiryDate}
              onChange={() => {}}
              disabled
            />
          </div>
        </div>

        {/* Days section */}
        <div className="tp-exec-days-wrapper">
          {days.map((day, index) => (
            <div key={day.key} className="tp-exec-day-card">
              <div className="tp-exec-day-header">
                <div className="tp-exec-day-title">Day {day.dayNumber}</div>
                <div className="tp-exec-day-small">
                  <input
                    type="date"
                    className="tp-exec-input"
                    style={{ padding: "4px 8px", fontSize: "12px" }}
                    value={day.date}
                    disabled={index !== 0}
                    onChange={(e) => {
                      if (index === 0) {
                        handleDay1DateChange(e.target.value);
                      }
                    }}
                  />
                </div>
              </div>

              {/* Row 1: Type only */}
              <div className="tp-exec-day-row">
                <div className="tp-exec-form-field">
                  <span className="tp-exec-label">Type</span>
                  <div className="tp-exec-radio-group">
                    <label className="tp-exec-radio-label">
                      <input
                        type="radio"
                        name={`day-${index}-type`}
                        value="travel"
                        checked={day.tripType === "travel"}
                        onChange={() =>
                          handleDayChange(index, "tripType", "travel")
                        }
                      />
                      Travel
                    </label>
                    <label className="tp-exec-radio-label">
                      <input
                        type="radio"
                        name={`day-${index}-type`}
                        value="tour"
                        checked={day.tripType === "tour"}
                        onChange={() =>
                          handleDayChange(index, "tripType", "tour")
                        }
                      />
                      Tour
                    </label>
                  </div>
                </div>
              </div>

              {/* Row 2: From – To – Mode inline (only for travel) */}
              {day.tripType === "travel" && (
                <div className="tp-exec-day-row tp-exec-day-row-inline">
                  <div className="tp-exec-form-field">
                    <label className="tp-exec-label">From</label>
                    <input
                      className="tp-exec-input"
                      value={day.from}
                      onChange={(e) =>
                        handleDayChange(index, "from", e.target.value)
                      }
                      placeholder="Origin destination"
                    />
                  </div>

                  <div className="tp-exec-form-field">
                    <label className="tp-exec-label">To</label>
                    <input
                      className="tp-exec-input"
                      value={day.to}
                      onChange={(e) =>
                        handleDayChange(index, "to", e.target.value)
                      }
                      placeholder="Arrival destination"
                    />
                  </div>

                  <div className="tp-exec-form-field">
                    <label className="tp-exec-label">Mode</label>
                    <select
                      className="tp-exec-select"
                      value={day.mode}
                      onChange={(e) =>
                        handleDayChange(index, "mode", e.target.value)
                      }
                    >
                      <option value="train">Train</option>
                      <option value="flight">Flight</option>
                      
                    </select>
                  </div>
                </div>
              )}
            </div>
          ))}

          <button
            type="button"
            className="tp-exec-add-day-btn"
            onClick={handleAddDay}
          >
            <span>+</span> Add another day
          </button>

          {days.length > 1 && (
            <button
              type="button"
              className="tp-exec-remove-day-btn"
              onClick={handleRemoveLastDay}
            >
              <span>−</span> Remove last day
            </button>
          )}
        </div>

        {/* Urgency + submit */}
        <div className="tp-exec-urgency-row">
          <div className="tp-exec-urgency-group">
            <label className="tp-exec-radio-label">
              <input
                type="radio"
                name="urgency"
                value="non-urgent"
                checked={urgency === "non-urgent"}
                onChange={() => setUrgency("non-urgent")}
              />
              Non urgent
            </label>
            <label className="tp-exec-radio-label">
              <input
                type="radio"
                name="urgency"
                value="urgent"
                checked={urgency === "urgent"}
                onChange={() => setUrgency("urgent")}
              />
              Urgent
            </label>
          </div>

          <div className="tp-exec-submit-wrapper">
            <button
              type="submit"
              className="tp-exec-submit-btn"
              disabled={formBusy || selectedEnquiryId}
            >
              {formBusy ? "Submitting..." : "Submit enquiry"}
            </button>
          </div>
        </div>

        {formError && <div className="tp-exec-error">{formError}</div>}
        {formSuccess && <div className="tp-exec-success">{formSuccess}</div>}
      </form>
    </div>
  );
};

export default MakeEnquiry;
