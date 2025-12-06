import React from "react";
import { useNavigate } from "react-router-dom";

const Unauthorized = () => {
  const navigate = useNavigate();

  return (
    <>
      <style>{`
        .tp-unauth-page {
          min-height: calc(100vh - 150px);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 40px 16px;
          background:
            radial-gradient(circle at 0% 0%, rgba(56,189,248,0.12), transparent 55%),
            radial-gradient(circle at 100% 0%, rgba(251,146,60,0.12), transparent 60%),
            radial-gradient(circle at 50% 100%, rgba(129,140,248,0.12), transparent 60%),
            #f3f4f6;
          color: #0f172a;
        }

        .tp-unauth-card {
          width: 100%;
          max-width: 480px;
          padding: 34px 28px;
          border-radius: 22px;
          background:
            radial-gradient(circle at 0% 0%, rgba(56,189,248,0.18), transparent 55%),
            radial-gradient(circle at 100% 100%, rgba(129,140,248,0.16), transparent 55%),
            rgba(255,255,255,0.92);
          border: 1px solid rgba(148,163,184,0.45);
          box-shadow:
            0 20px 50px rgba(15,23,42,0.12),
            inset 0 0 0 1px rgba(255,255,255,0.8);
          backdrop-filter: blur(16px);
          text-align: center;
          animation: tp-fade-in 0.35s ease-out;
        }

        @keyframes tp-fade-in {
          from { opacity: 0; transform: translateY(15px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .tp-unauth-icon {
          width: 64px;
          height: 64px;
          border-radius: 50%;
          margin: 0 auto 16px auto;
          background: rgba(248,113,113,0.12);
          border: 1px solid rgba(248,113,113,0.4);
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow:
            0 12px 28px rgba(248,113,113,0.25),
            inset 0 0 0 1px rgba(255,255,255,0.8);
        }

        .tp-unauth-title {
          font-size: 26px;
          font-weight: 800;
          margin-bottom: 8px;
          background: linear-gradient(120deg, #ef4444, #f97316, #6366f1);
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
        }

        .tp-unauth-desc {
          font-size: 14px;
          color: #6b7280;
          margin-top: 4px;
          margin-bottom: 24px;
        }

        .tp-unauth-btn {
          padding: 12px 18px;
          border-radius: 12px;
          border: none;
          cursor: pointer;
          background: linear-gradient(135deg, #38bdf8, #6366f1, #f97316);
          background-size: 220% 220%;
          font-size: 14px;
          font-weight: 600;
          color: #f9fafb;
          box-shadow:
            0 14px 34px rgba(59,130,246,0.35),
            inset 0 0 0 1px rgba(255,255,255,0.15);
          transition: background-position 1.4s ease, transform 0.15s ease;
        }

        .tp-unauth-btn:hover {
          transform: translateY(-2px);
          background-position: 100% 0%;
        }

        .tp-unauth-btn:active {
          transform: translateY(1px) scale(0.98);
        }
      `}</style>

      <section className="tp-unauth-page">
        <div className="tp-unauth-card">
          <div className="tp-unauth-icon">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="32"
              height="32"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ color: "#ef4444" }}
              viewBox="0 0 24 24"
            >
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <circle cx="12" cy="16" r="1" />
            </svg>
          </div>

          <h2 className="tp-unauth-title">Access Denied</h2>
          <p className="tp-unauth-desc">
            You do not have permission to view this page.  
            Please login with an authorized account.
          </p>

          <button className="tp-unauth-btn" onClick={() => navigate("/login")}>
            Go to Login
          </button>
        </div>
      </section>
    </>
  );
};

export default Unauthorized;
