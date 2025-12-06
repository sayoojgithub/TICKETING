;
// src/pages/ticketing/AssignedEnquiryDetailsPage.jsx
import React, { useEffect, useState } from "react";
import API from "../../api";
import AssignedEnquiryDetails from "./AssignedEnquiryDetails";
import { toast } from "react-toastify";

const AssignedEnquiryDetailsPage = ({ enquiryId, onBack }) => {
  const [enquiry, setEnquiry] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Load enquiry details
  useEffect(() => {
    const fetchDetails = async () => {
      if (!enquiryId) return;
      setLoading(true);
      setError("");
      try {
        const res = await API.get(`/ticketing/enquiries/${enquiryId}`);
        const data = res.data.enquiry || res.data;
        setEnquiry(data);
      } catch (err) {
        console.error("Enquiry details error:", err);
        setError(
          err.response?.data?.message || "Failed to load enquiry details."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDetails();
  }, [enquiryId]);

  // Save ticketing response (real response + suggestions)
  const handleSave = async (id, daysPayload) => {
    if (!id) return;
    setSaving(true);
    try {
      const res = await API.put(
        `/ticketing/enquiries/${id}/ticketing-response`,
        { days: daysPayload }
      );

      const updated = res.data.enquiry || res.data;
      setEnquiry(updated); // so UI reflects saved data

      toast.success("Ticketing response saved.");
      onBack();
    } catch (err) {
      console.error("Save ticketing response error:", err);
      toast.error(
        err.response?.data?.message ||
          "Failed to save ticketing response."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="tp-exec-card">
        <div className="tp-exec-loading">Loading enquiry details...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="tp-exec-card">
        <div className="tp-exec-error">{error}</div>
        <button
          type="button"
          className="tp-exec-small-btn"
          onClick={onBack}
          style={{ marginTop: 8 }}
        >
          ← Back to assigned enquiries
        </button>
      </div>
    );
  }

  if (!enquiry) return null;

  return (
    <AssignedEnquiryDetails
      enquiry={enquiry}
      onClose={onBack}
      onSave={handleSave}
      saving={saving} // if you want to disable button / show "Saving..."
    />
  );
};

export default AssignedEnquiryDetailsPage;
