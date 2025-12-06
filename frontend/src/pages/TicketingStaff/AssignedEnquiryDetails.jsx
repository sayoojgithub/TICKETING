
import React, { useEffect, useState } from "react";
import Select from "react-select";
import { airlineOptions } from "./airlineOptions";
// const airlineOptions = [
//   { value: "IndiGo", label: "IndiGo" },
//   { value: "Air India", label: "Air India" },
//   { value: "Vistara", label: "Vistara" },
//   { value: "SpiceJet", label: "SpiceJet" },
//   { value: "Akasa Air", label: "Akasa Air" },
//   { value: "AirAsia India", label: "AirAsia India" },
//   { value: "Go First", label: "Go First" },
//   { value: "Alliance Air", label: "Alliance Air" },

//   // International
//   { value: "Emirates", label: "Emirates" },
//   { value: "Qatar Airways", label: "Qatar Airways" },
//   { value: "Etihad Airways", label: "Etihad Airways" },
//   { value: "Singapore Airlines", label: "Singapore Airlines" },
//   { value: "Malaysia Airlines", label: "Malaysia Airlines" },
//   { value: "Air Arabia", label: "Air Arabia" },
//   { value: "Saudi Arabian Airlines", label: "Saudi Arabian Airlines" },
//   { value: "Oman Air", label: "Oman Air" },
//   { value: "Kuwait Airways", label: "Kuwait Airways" },
//   { value: "Turkish Airlines", label: "Turkish Airlines" },
//   { value: "British Airways", label: "British Airways" },
//   { value: "Lufthansa", label: "Lufthansa" },
//   { value: "KLM Royal Dutch Airlines", label: "KLM Royal Dutch Airlines" },
//   { value: "Air France", label: "Air France" },
//   { value: "Swiss International Air Lines", label: "Swiss International Air Lines" },
//   { value: "Thai Airways", label: "Thai Airways" },
//   { value: "SriLankan Airlines", label: "SriLankan Airlines" },
//   { value: "Cathay Pacific", label: "Cathay Pacific" },
//   { value: "Japan Airlines", label: "Japan Airlines" },
//   { value: "Korean Air", label: "Korean Air" },
//   { value: "Philippine Airlines", label: "Philippine Airlines" },
//   { value: "Biman Bangladesh Airlines", label: "Biman Bangladesh Airlines" },
//   { value: "Nepal Airlines", label: "Nepal Airlines" },
// ];


const statusOptions = [
  { value: "available", label: "Available" },
  { value: "not-available", label: "Not available" },
];

const directOptions = [
  { value: "direct", label: "Direct" },
  { value: "connection", label: "Connection" },
];

const formatDate = (d) => {
  if (!d) return "-";
  const date = new Date(d);
  if (isNaN(date.getTime())) return "-";

  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();

  return `${day}/${month}/${year}`;
};

const normaliseDays = (days) => {
  if (!Array.isArray(days)) return [];

  return days.map((d) => {
    const baseMode = d.mode || "flight";

    const baseResponse = d.dayResponse || {};
    const baseSuggestions = Array.isArray(d.daySuggestions)
      ? d.daySuggestions
      : [];

    return {
      ...d,
      dayResponse: {
        status: baseResponse.status || "",
        isDirect: baseResponse.isDirect || "direct",
        amount:
          baseResponse.amount != null ? String(baseResponse.amount) : "",
        airline: baseResponse.airline || "",
        trainName: baseResponse.trainName || "",
        mode: baseResponse.mode || baseMode,
        connections: Array.isArray(baseResponse.connections)
          ? baseResponse.connections.map((c) => ({
              via: c.via || "",
              layover: c.layover || "",
              airline: c.airline || "",
              trainName: c.trainName || "",
              // 🔹 local string for per-connection amount
              amount: c.amount != null ? String(c.amount) : "",
            }))
          : [],
      },
      daySuggestions: baseSuggestions.map((s) => ({
        suggestedDate: s.suggestedDate
          ? new Date(s.suggestedDate).toISOString().slice(0, 10)
          : "",
        isDirect: s.isDirect || "direct",
        amount: s.amount != null ? String(s.amount) : "",
        airline: s.airline || "",
        trainName: s.trainName || "",
        mode: s.mode || baseMode,
        connections: Array.isArray(s.connections)
          ? s.connections.map((c) => ({
              via: c.via || "",
              layover: c.layover || "",
              airline: c.airline || "",
              trainName: c.trainName || "",
              amount: c.amount != null ? String(c.amount) : "",
            }))
          : [],
      })),
    };
  });
};

const reactSelectStyles = {
  control: (base, state) => ({
    ...base,
    minHeight: 32,
    borderRadius: 999,
    borderColor: state.isFocused ? "#6366f1" : "#d1d5db",
    boxShadow: "none",
    "&:hover": {
      borderColor: "#9ca3af",
    },
    fontSize: 12,
    backgroundColor: "#ffffff",
  }),
  valueContainer: (base) => ({
    ...base,
    padding: "0 8px",
  }),
  indicatorsContainer: (base) => ({
    ...base,
    paddingRight: 6,
  }),
  menu: (base) => ({
    ...base,
    fontSize: 12,
    borderRadius: 12,
  }),
};

// shared input style to look like react-select pill
const pillInputStyle = {
  borderRadius: 999,
  border: "1px solid #d1d5db",
  padding: "6px 10px",
  fontSize: 12,
  backgroundColor: "#ffffff",
  outline: "none",
};

const AssignedEnquiryDetails = ({ enquiry, onClose, onSave, saving }) => {
  const [openDayIndex, setOpenDayIndex] = useState(null);
  const [daysState, setDaysState] = useState(() =>
    normaliseDays(enquiry?.days)
  );
  const [validationError, setValidationError] = useState("");

  useEffect(() => {
    setDaysState(normaliseDays(enquiry?.days));
    setOpenDayIndex(null);
  }, [enquiry]);

  if (!enquiry) return null;

  const days = daysState;

  const toggleDay = (index) => {
    setOpenDayIndex((prev) => (prev === index ? null : index));
  };

  const updateDayState = (dayIndex, updater) => {
    setDaysState((prev) =>
      prev.map((d, idx) => {
        if (idx !== dayIndex) return d;
        return typeof updater === "function" ? updater(d) : d;
      })
    );
  };

  const updateDayResponseField = (dayIndex, field, value) => {
    updateDayState(dayIndex, (d) => ({
      ...d,
      dayResponse: {
        ...d.dayResponse,
        [field]: value,
      },
    }));
  };

  const addResponseConnection = (dayIndex) => {
    updateDayState(dayIndex, (d) => ({
      ...d,
      dayResponse: {
        ...d.dayResponse,
        connections: [
          ...(d.dayResponse.connections || []),
          {
            via: "",
            layover: "",
            airline: "",
            trainName: "",
            amount: "", // 🔹 new field
          },
        ],
      },
    }));
  };

  const updateResponseConnection = (
    dayIndex,
    connIndex,
    field,
    value
  ) => {
    updateDayState(dayIndex, (d) => {
      const list = d.dayResponse.connections || [];
      const next = list.map((c, idx) =>
        idx === connIndex ? { ...c, [field]: value } : c
      );
      return {
        ...d,
        dayResponse: {
          ...d.dayResponse,
          connections: next,
        },
      };
    });
  };

  const removeResponseConnection = (dayIndex, connIndex) => {
    updateDayState(dayIndex, (d) => {
      const list = d.dayResponse.connections || [];
      const next = list.filter((_, idx) => idx !== connIndex);
      return {
        ...d,
        dayResponse: {
          ...d.dayResponse,
          connections: next,
        },
      };
    });
  };

  const addSuggestion = (dayIndex) => {
    updateDayState(dayIndex, (d) => {
      const baseMode = d.mode || "flight";
      const newSuggestion = {
        suggestedDate: d.date
          ? new Date(d.date).toISOString().slice(0, 10)
          : "",
        isDirect: "direct",
        amount: "",
        airline: "",
        trainName: "",
        mode: baseMode,
        connections: [],
      };

      return {
        ...d,
        daySuggestions: [...(d.daySuggestions || []), newSuggestion],
      };
    });
  };

  const updateSuggestionField = (
    dayIndex,
    sugIndex,
    field,
    value
  ) => {
    updateDayState(dayIndex, (d) => {
      const list = d.daySuggestions || [];
      const next = list.map((s, idx) =>
        idx === sugIndex ? { ...s, [field]: value } : s
      );
      return {
        ...d,
        daySuggestions: next,
      };
    });
  };

  const addSuggestionConnection = (dayIndex, sugIndex) => {
    updateDayState(dayIndex, (d) => {
      const list = d.daySuggestions || [];
      const next = list.map((s, idx) =>
        idx === sugIndex
          ? {
              ...s,
              connections: [
                ...(s.connections || []),
                {
                  via: "",
                  layover: "",
                  airline: "",
                  trainName: "",
                  amount: "",
                },
              ],
            }
          : s
      );
      return {
        ...d,
        daySuggestions: next,
      };
    });
  };

  const updateSuggestionConnection = (
    dayIndex,
    sugIndex,
    connIndex,
    field,
    value
  ) => {
    updateDayState(dayIndex, (d) => {
      const sugList = d.daySuggestions || [];
      const nextSug = sugList.map((s, sIdx) => {
        if (sIdx !== sugIndex) return s;
        const connList = s.connections || [];
        const nextConn = connList.map((c, cIdx) =>
          cIdx === connIndex ? { ...c, [field]: value } : c
        );
        return { ...s, connections: nextConn };
      });
      return {
        ...d,
        daySuggestions: nextSug,
      };
    });
  };

  const removeSuggestionConnection = (
    dayIndex,
    sugIndex,
    connIndex
  ) => {
    updateDayState(dayIndex, (d) => {
      const sugList = d.daySuggestions || [];
      const nextSug = sugList.map((s, sIdx) => {
        if (sIdx !== sugIndex) return s;
        const connList = s.connections || [];
        const nextConn = connList.filter(
          (_, cIdx) => cIdx !== connIndex
        );
        return { ...s, connections: nextConn };
      });
      return {
        ...d,
        daySuggestions: nextSug,
      };
    });
  };

  const removeSuggestion = (dayIndex, sugIndex) => {
    updateDayState(dayIndex, (d) => {
      const list = d.daySuggestions || [];
      const next = list.filter((_, idx) => idx !== sugIndex);
      return {
        ...d,
        daySuggestions: next,
      };
    });
  };

  const handleSave = () => {
    setValidationError("");

    const missingStatusDays = daysState.filter(
      (d) =>
        d.type === "travel" &&
        (!d.dayResponse || !d.dayResponse.status)
    );

    if (missingStatusDays.length > 0) {
      setValidationError(
        "Please select status (Available / Not available) for all travel days before saving."
      );
      return;
    }

    const payloadDays = daysState.map((d) => ({
      dayNumber: d.dayNumber,
      date: d.date,
      type: d.type,
      from: d.from,
      to: d.to,
      mode: d.mode,
      dayResponse: d.dayResponse,
      daySuggestions: d.daySuggestions,
    }));

    if (onSave) {
      onSave(enquiry._id, payloadDays);
    } else {
      console.log("Ticketing response payload:", {
        enquiryId: enquiry._id,
        days: payloadDays,
      });
    }
  };

  return (
    <div className="tp-exec-card">
      {/* 🔴 Validation popup */}
      {validationError && (
        <div
          style={{
            marginBottom: 8,
            padding: "8px 10px",
            borderRadius: 12,
            border: "1px solid rgba(248,113,113,0.7)",
            background: "rgba(254,242,242,0.96)",
            color: "#b91c1c",
            fontSize: 12,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 8,
          }}
        >
          <span>{validationError}</span>
          <button
            type="button"
            className="tp-exec-small-btn"
            onClick={() => setValidationError("")}
            style={{
              background: "rgba(248,113,113,0.12)",
              color: "#b91c1c",
            }}
          >
            Close
          </button>
        </div>
      )}

      {/* Header */}
      <div className="tp-exec-card-header">
        <div>
          <div className="tp-exec-card-title">
            {enquiry.clientName} ({enquiry.clientId})
          </div>
          <div className="tp-exec-card-sub">
            Pax: {enquiry.pax} · Enquiry date:{" "}
            {formatDate(enquiry.enquiryDate)} ·{" "}
            <span
              className={
                enquiry.urgency === "urgent"
                  ? "tp-exec-chip tp-exec-chip-danger"
                  : "tp-exec-chip"
              }
            >
              {enquiry.urgency || "non-urgent"}
            </span>
          </div>
        </div>

        <div style={{ display: "flex", gap: 8 }}>
          <button
            type="button"
            className="tp-exec-small-btn"
            onClick={handleSave}
            disabled={saving}
          >
            {saving ? "Saving..." : "Save response"}
          </button>
          <button
            type="button"
            className="tp-exec-small-btn"
            onClick={onClose}
          >
            ← Back
          </button>
        </div>
      </div>

      {/* Days */}
      <div className="tp-exec-days-wrapper">
        {days.length === 0 && (
          <div className="tp-exec-empty">No day-wise plan available.</div>
        )}

        {days.map((day, index) => {
          const isOpen = openDayIndex === index;
          const tripType = day.type || "travel";
          const response = day.dayResponse || {};
          const suggestions = day.daySuggestions || [];
          const baseMode = day.mode || "flight";

          const isFlightDay =
            baseMode === "flight" || baseMode === "both";
          const isTrainDay =
            baseMode === "train" || baseMode === "both";

          return (
            <div
              key={`${day.dayNumber || index + 1}-${index}`}
              className="tp-exec-day-card"
            >
              {/* Day header */}
              <div className="tp-exec-day-header">
                <div className="tp-exec-day-title">
                  Day {day.dayNumber || index + 1}
                </div>

                <div className="tp-exec-day-small">
                  {tripType === "tour" ? (
                    <span className="tp-exec-day-date-pill-tour">
                      {formatDate(day.date)}
                    </span>
                  ) : (
                    <span className="tp-exec-day-date-pill-travel">
                      {formatDate(day.date)}
                    </span>
                  )}{" "}
                  · {tripType === "tour" ? "Tour" : "Travel"}
                </div>

                <button
                  type="button"
                  className="tp-exec-link-btn"
                  onClick={() => toggleDay(index)}
                  style={{ marginLeft: "auto" }}
                >
                  {isOpen ? "Hide" : "View"}
                </button>
              </div>

              {/* Body */}
              {isOpen && (
                <div className="tp-exec-day-body">
                  {/* Base info */}
                  <div className="tp-exec-form-field">
                    <span className="tp-exec-label">Type</span>
                    <div className="tp-exec-value">
                      {tripType === "tour" ? "Tour" : "Travel"}
                    </div>
                  </div>

                  {tripType === "travel" && (
                    <div className="tp-exec-day-row-inline">
                      <div className="tp-exec-form-field">
                        <label className="tp-exec-label">From</label>
                        <div className="tp-exec-value">
                          {day.from || "-"}
                        </div>
                      </div>

                      <div className="tp-exec-form-field">
                        <label className="tp-exec-label">To</label>
                        <div className="tp-exec-value">
                          {day.to || "-"}
                        </div>
                      </div>

                      <div className="tp-exec-form-field">
                        <label className="tp-exec-label">Mode</label>
                        <div className="tp-exec-value">
                          {day.mode || "-"}
                        </div>
                      </div>
                    </div>
                  )}

                  {tripType === "tour" && (
                    <div
                      className="tp-exec-form-field"
                      style={{ marginTop: 4 }}
                    >
                      <label className="tp-exec-label">
                        Tour notes / description
                      </label>
                      <div className="tp-exec-value">
                        {day.description || "-"}
                      </div>
                    </div>
                  )}

                  {/* Travel-only: Real response + Suggestions */}
                  {tripType === "travel" && (
                    <>
                      {/* REAL RESPONSE */}
                      <div
                        className="tp-exec-form-field"
                        style={{
                          marginTop: 10,
                          padding: 10,
                          borderRadius: 14,
                          background:
                            response.status === "available"
                              ? "rgba(239,246,255,0.9)"
                              : "rgba(248,250,252,0.96)",
                          border:
                            response.status === "available"
                              ? "1px dashed rgba(148,163,184,0.9)"
                              : "1px solid rgba(229,231,235,1)",
                          gap: 8,
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                          }}
                        >
                          <span
                            style={{
                              fontSize: 11,
                              fontWeight: 600,
                              textTransform: "uppercase",
                              letterSpacing: "0.14em",
                              color: "#4b5563",
                            }}
                          >
                            Real response
                          </span>

                          {response.status && (
                            <span
                              style={{
                                fontSize: 11,
                                padding: "2px 8px",
                                borderRadius: 999,
                                border:
                                  response.status === "available"
                                    ? "1px solid rgba(22,163,74,0.4)"
                                    : "1px solid rgba(239,68,68,0.4)",
                                background:
                                  response.status === "available"
                                    ? "rgba(34,197,94,0.12)"
                                    : "rgba(248,113,113,0.14)",
                                color:
                                  response.status === "available"
                                    ? "#166534"
                                    : "#b91c1c",
                              }}
                            >
                              {response.status === "available"
                                ? "Available"
                                : "Not available"}
                            </span>
                          )}
                        </div>

                        {/* Status (react-select) */}
                        <div className="tp-exec-day-row-inline">
                          <div className="tp-exec-form-field">
                            <label className="tp-exec-label">
                              Status
                            </label>
                            <Select
                              value={
                                response.status
                                  ? statusOptions.find(
                                      (o) =>
                                        o.value === response.status
                                    ) || null
                                  : null
                              }
                              onChange={(opt) =>
                                updateDayResponseField(
                                  index,
                                  "status",
                                  opt ? opt.value : ""
                                )
                              }
                              options={statusOptions}
                              isClearable
                              placeholder=""
                              styles={reactSelectStyles}
                            />
                          </div>
                        </div>

                        {/* If AVAILABLE, show details */}
                        {response.status === "available" && (
                          <>
                            <div className="tp-exec-day-row-inline">
                              <div className="tp-exec-form-field">
                                <label className="tp-exec-label">
                                  Direct / connection
                                </label>
                                <Select
                                  value={
                                    response.isDirect
                                      ? directOptions.find(
                                          (o) =>
                                            o.value ===
                                            response.isDirect
                                        ) || null
                                      : directOptions[0]
                                  }
                                  onChange={(opt) =>
                                    updateDayResponseField(
                                      index,
                                      "isDirect",
                                      opt ? opt.value : "direct"
                                    )
                                  }
                                  options={directOptions}
                                  isClearable={false}
                                  placeholder=""
                                  styles={reactSelectStyles}
                                />
                              </div>

                              {/* 🔹 Day-level total amount (unchanged) */}
                              <div className="tp-exec-form-field">
                                <label className="tp-exec-label">
                                  Amount (total for this day)
                                </label>
                                <input
                                  type="number"
                                  min="0"
                                  value={response.amount || ""}
                                  onChange={(e) =>
                                    updateDayResponseField(
                                      index,
                                      "amount",
                                      e.target.value
                                    )
                                  }
                                  style={pillInputStyle}
                                />
                              </div>
                            </div>

                            {/* Flight real response (TOP airline only if DIRECT) */}
                            {isFlightDay &&
                              response.isDirect !== "connection" && (
                                <div className="tp-exec-form-field">
                                  <label className="tp-exec-label">
                                    Airline
                                  </label>
                                  <Select
                                    value={
                                      response.airline
                                        ? {
                                            value: response.airline,
                                            label: response.airline,
                                          }
                                        : null
                                    }
                                    onChange={(opt) =>
                                      updateDayResponseField(
                                        index,
                                        "airline",
                                        opt ? opt.value : ""
                                      )
                                    }
                                    options={airlineOptions}
                                    isClearable
                                    placeholder=""
                                    styles={reactSelectStyles}
                                  />
                                </div>
                              )}

                            {/* Train real response (TOP train name only if DIRECT) */}
                            {isTrainDay &&
                              response.isDirect !== "connection" && (
                                <div className="tp-exec-form-field">
                                  <label className="tp-exec-label">
                                    Train name
                                  </label>
                                  <input
                                    value={response.trainName || ""}
                                    onChange={(e) =>
                                      updateDayResponseField(
                                        index,
                                        "trainName",
                                        e.target.value
                                      )
                                    }
                                    style={pillInputStyle}
                                  />
                                </div>
                              )}

                            {/* Connections when connection */}
                            {response.isDirect === "connection" && (
                              <div className="tp-exec-form-field">
                                <label className="tp-exec-label">
                                  Connections
                                </label>

                                {(response.connections || []).map(
                                  (conn, cIdx) => (
                                    <div
                                      key={cIdx}
                                      className="tp-exec-day-row-inline"
                                      style={{
                                        marginTop: 4,
                                        padding: 6,
                                        borderRadius: 10,
                                        background:
                                          "rgba(15,23,42,0.02)",
                                      }}
                                    >
                                      <div className="tp-exec-form-field">
                                        <label className="tp-exec-label">
                                          Via
                                        </label>
                                        <input
                                          value={conn.via || ""}
                                          onChange={(e) =>
                                            updateResponseConnection(
                                              index,
                                              cIdx,
                                              "via",
                                              e.target.value
                                            )
                                          }
                                          style={pillInputStyle}
                                        />
                                      </div>

                                      <div className="tp-exec-form-field">
                                        <label className="tp-exec-label">
                                          Layover time
                                        </label>
                                        <input
                                          value={conn.layover || ""}
                                          onChange={(e) =>
                                            updateResponseConnection(
                                              index,
                                              cIdx,
                                              "layover",
                                              e.target.value
                                            )
                                          }
                                          style={pillInputStyle}
                                        />
                                      </div>

                                      {/* Airline / train per connection */}
                                      {isFlightDay && (
                                        <div className="tp-exec-form-field">
                                          <label className="tp-exec-label">
                                            Airline
                                          </label>
                                          <Select
                                            value={
                                              conn.airline
                                                ? {
                                                    value:
                                                      conn.airline,
                                                    label:
                                                      conn.airline,
                                                  }
                                                : null
                                            }
                                            onChange={(opt) =>
                                              updateResponseConnection(
                                                index,
                                                cIdx,
                                                "airline",
                                                opt ? opt.value : ""
                                              )
                                            }
                                            options={airlineOptions}
                                            isClearable
                                            placeholder=""
                                            styles={reactSelectStyles}
                                          />
                                        </div>
                                      )}

                                      {isTrainDay && (
                                        <div className="tp-exec-form-field">
                                          <label className="tp-exec-label">
                                            Train name
                                          </label>
                                          <input
                                            value={
                                              conn.trainName || ""
                                            }
                                            onChange={(e) =>
                                              updateResponseConnection(
                                                index,
                                                cIdx,
                                                "trainName",
                                                e.target.value
                                              )
                                            }
                                            style={pillInputStyle}
                                          />
                                        </div>
                                      )}

                                      {/* 🔹 Per-connection amount */}
                                      <div className="tp-exec-form-field">
                                        <label className="tp-exec-label">
                                          Amount (this leg)
                                        </label>
                                        <input
                                          type="number"
                                          min="0"
                                          value={conn.amount || ""}
                                          onChange={(e) =>
                                            updateResponseConnection(
                                              index,
                                              cIdx,
                                              "amount",
                                              e.target.value
                                            )
                                          }
                                          style={pillInputStyle}
                                        />
                                      </div>

                                      <div
                                        className="tp-exec-form-field"
                                        style={{
                                          justifyContent: "flex-end",
                                          alignItems: "flex-end",
                                        }}
                                      >
                                        <button
                                          type="button"
                                          className="tp-exec-small-btn"
                                          onClick={() =>
                                            removeResponseConnection(
                                              index,
                                              cIdx
                                            )
                                          }
                                        >
                                          ✕
                                        </button>
                                      </div>
                                    </div>
                                  )
                                )}

                                <button
                                  type="button"
                                  className="tp-exec-link-btn"
                                  style={{ marginTop: 4 }}
                                  onClick={() =>
                                    addResponseConnection(index)
                                  }
                                >
                                  + Add connection
                                </button>
                              </div>
                            )}
                          </>
                        )}
                      </div>

                      {/* SUGGESTIONS – only when status = not-available */}
                      {response.status === "not-available" && (
                        <div
                          className="tp-exec-form-field"
                          style={{
                            marginTop: 10,
                            padding: 10,
                            borderRadius: 14,
                            background: "rgba(239,246,255,0.9)",
                            border: "1px dashed rgba(148,163,184,0.9)",
                            gap: 8,
                          }}
                        >
                          <div
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                            }}
                          >
                            <span
                              style={{
                                fontSize: 11,
                                fontWeight: 600,
                                textTransform: "uppercase",
                                letterSpacing: "0.14em",
                                color: "#1e3a8a",
                              }}
                            >
                              Suggestions
                            </span>
                            <span
                              style={{
                                fontSize: 11,
                                padding: "2px 8px",
                                borderRadius: 999,
                                background: "rgba(59,130,246,0.08)",
                                border:
                                  "1px solid rgba(59,130,246,0.35)",
                                color: "#1d4ed8",
                              }}
                            >
                              Alternatives
                            </span>
                          </div>

                          {(suggestions || []).map((s, sIdx) => {
                            const sugMode = s.mode || baseMode;
                            const sugIsFlight =
                              sugMode === "flight" || sugMode === "both";
                            const sugIsTrain =
                              sugMode === "train" || sugMode === "both";

                            return (
                              <div
                                key={sIdx}
                                style={{
                                  borderRadius: 10,
                                  border: "1px solid #e5e7eb",
                                  padding: 8,
                                  marginTop: 6,
                                  background: "#ffffff",
                                  display: "flex",
                                  flexDirection: "column",
                                  gap: 6,
                                }}
                              >
                                <div className="tp-exec-day-row-inline">
                                  <div className="tp-exec-form-field">
                                    <label className="tp-exec-label">
                                      Suggested date
                                    </label>
                                    <input
                                      type="date"
                                      value={s.suggestedDate || ""}
                                      onChange={(e) =>
                                        updateSuggestionField(
                                          index,
                                          sIdx,
                                          "suggestedDate",
                                          e.target.value
                                        )
                                      }
                                      style={pillInputStyle}
                                    />
                                  </div>

                                  <div className="tp-exec-form-field">
                                    <label className="tp-exec-label">
                                      Direct / connection
                                    </label>
                                    <Select
                                      value={
                                        directOptions.find(
                                          (o) =>
                                            o.value ===
                                            (s.isDirect || "direct")
                                        ) || directOptions[0]
                                      }
                                      onChange={(opt) =>
                                        updateSuggestionField(
                                          index,
                                          sIdx,
                                          "isDirect",
                                          opt ? opt.value : "direct"
                                        )
                                      }
                                      options={directOptions}
                                      isClearable={false}
                                      placeholder=""
                                      styles={reactSelectStyles}
                                    />
                                  </div>
                                </div>

                                {/* TOP airline / train only if DIRECT */}
                                {sugIsFlight &&
                                  s.isDirect !== "connection" && (
                                    <div className="tp-exec-form-field">
                                      <label className="tp-exec-label">
                                        Airline
                                      </label>
                                      <Select
                                        value={
                                          s.airline
                                            ? {
                                                value: s.airline,
                                                label: s.airline,
                                              }
                                            : null
                                        }
                                        onChange={(opt) =>
                                          updateSuggestionField(
                                            index,
                                            sIdx,
                                            "airline",
                                            opt ? opt.value : ""
                                          )
                                        }
                                        options={airlineOptions}
                                        isClearable
                                        placeholder=""
                                        styles={reactSelectStyles}
                                      />
                                    </div>
                                  )}

                                {sugIsTrain &&
                                  s.isDirect !== "connection" && (
                                    <div className="tp-exec-form-field">
                                      <label className="tp-exec-label">
                                        Train name
                                      </label>
                                      <input
                                        value={s.trainName || ""}
                                        onChange={(e) =>
                                          updateSuggestionField(
                                            index,
                                            sIdx,
                                            "trainName",
                                            e.target.value
                                          )
                                        }
                                        style={pillInputStyle}
                                      />
                                    </div>
                                  )}

                                <div className="tp-exec-day-row-inline">
                                  <div className="tp-exec-form-field">
                                    <label className="tp-exec-label">
                                      Amount (total for suggestion)
                                    </label>
                                    <input
                                      type="number"
                                      min="0"
                                      value={s.amount || ""}
                                      onChange={(e) =>
                                        updateSuggestionField(
                                          index,
                                          sIdx,
                                          "amount",
                                          e.target.value
                                        )
                                      }
                                      style={pillInputStyle}
                                    />
                                  </div>
                                </div>

                                {s.isDirect === "connection" && (
                                  <div className="tp-exec-form-field">
                                    <label className="tp-exec-label">
                                      Connections
                                    </label>
                                    {(s.connections || []).map(
                                      (conn, cIdx) => (
                                        <div
                                          key={cIdx}
                                          className="tp-exec-day-row-inline"
                                          style={{
                                            marginTop: 4,
                                            padding: 6,
                                            borderRadius: 10,
                                            background:
                                              "rgba(15,23,42,0.02)",
                                          }}
                                        >
                                          <div className="tp-exec-form-field">
                                            <label className="tp-exec-label">
                                              Via
                                            </label>
                                            <input
                                              value={
                                                conn.via || ""
                                              }
                                              onChange={(e) =>
                                                updateSuggestionConnection(
                                                  index,
                                                  sIdx,
                                                  cIdx,
                                                  "via",
                                                  e.target.value
                                                )
                                              }
                                              style={pillInputStyle}
                                            />
                                          </div>
                                          <div className="tp-exec-form-field">
                                            <label className="tp-exec-label">
                                              Layover
                                            </label>
                                            <input
                                              value={
                                                conn.layover || ""
                                              }
                                              onChange={(e) =>
                                                updateSuggestionConnection(
                                                  index,
                                                  sIdx,
                                                  cIdx,
                                                  "layover",
                                                  e.target.value
                                                )
                                              }
                                              style={pillInputStyle}
                                            />
                                          </div>

                                          {sugIsFlight && (
                                            <div className="tp-exec-form-field">
                                              <label className="tp-exec-label">
                                                Airline
                                              </label>
                                              <Select
                                                value={
                                                  conn.airline
                                                    ? {
                                                        value:
                                                          conn.airline,
                                                        label:
                                                          conn.airline,
                                                      }
                                                    : null
                                                }
                                                onChange={(opt) =>
                                                  updateSuggestionConnection(
                                                    index,
                                                    sIdx,
                                                    cIdx,
                                                    "airline",
                                                    opt
                                                      ? opt.value
                                                      : ""
                                                  )
                                                }
                                                options={airlineOptions}
                                                isClearable
                                                placeholder=""
                                                styles={
                                                  reactSelectStyles
                                                }
                                              />
                                            </div>
                                          )}

                                          {sugIsTrain && (
                                            <div className="tp-exec-form-field">
                                              <label className="tp-exec-label">
                                                Train name
                                              </label>
                                              <input
                                                value={
                                                  conn.trainName ||
                                                  ""
                                                }
                                                onChange={(e) =>
                                                  updateSuggestionConnection(
                                                    index,
                                                    sIdx,
                                                    cIdx,
                                                    "trainName",
                                                    e.target.value
                                                  )
                                                }
                                                style={pillInputStyle}
                                              />
                                            </div>
                                          )}

                                          {/* 🔹 per-connection amount for suggestion */}
                                          <div className="tp-exec-form-field">
                                            <label className="tp-exec-label">
                                              Amount (this leg)
                                            </label>
                                            <input
                                              type="number"
                                              min="0"
                                              value={
                                                conn.amount || ""
                                              }
                                              onChange={(e) =>
                                                updateSuggestionConnection(
                                                  index,
                                                  sIdx,
                                                  cIdx,
                                                  "amount",
                                                  e.target.value
                                                )
                                              }
                                              style={pillInputStyle}
                                            />
                                          </div>

                                          <div
                                            className="tp-exec-form-field"
                                            style={{
                                              justifyContent:
                                                "flex-end",
                                              alignItems:
                                                "flex-end",
                                            }}
                                          >
                                            <button
                                              type="button"
                                              className="tp-exec-small-btn"
                                              onClick={() =>
                                                removeSuggestionConnection(
                                                  index,
                                                  sIdx,
                                                  cIdx
                                                )
                                              }
                                            >
                                              ✕
                                            </button>
                                          </div>
                                        </div>
                                      )
                                    )}

                                    <button
                                      type="button"
                                      className="tp-exec-link-btn"
                                      style={{ marginTop: 4 }}
                                      onClick={() =>
                                        addSuggestionConnection(
                                          index,
                                          sIdx
                                        )
                                      }
                                    >
                                      + Add connection
                                    </button>
                                  </div>
                                )}

                                <div
                                  style={{
                                    display: "flex",
                                    justifyContent: "flex-end",
                                  }}
                                >
                                  <button
                                    type="button"
                                    className="tp-exec-small-btn"
                                    onClick={() =>
                                      removeSuggestion(index, sIdx)
                                    }
                                  >
                                    Remove suggestion
                                  </button>
                                </div>
                              </div>
                            );
                          })}

                          <button
                            type="button"
                            className="tp-exec-link-btn"
                            style={{ marginTop: 6 }}
                            onClick={() => addSuggestion(index)}
                          >
                            + Add suggestion
                          </button>
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default AssignedEnquiryDetails;
