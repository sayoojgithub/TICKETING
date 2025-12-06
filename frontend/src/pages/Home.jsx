
// src/pages/Home.jsx
import React from "react";
import { useNavigate } from "react-router-dom";

const Home = () => {
  const navigate = useNavigate();

  return (
    <>
      <style>{`
        .tp-home {
          min-height: calc(100vh - 160px);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 40px 16px 32px 16px;
          background:
            radial-gradient(circle at 0% 0%, rgba(56, 189, 248, 0.15), transparent 55%),
            radial-gradient(circle at 100% 0%, rgba(251, 146, 60, 0.12), transparent 60%),
            radial-gradient(circle at 50% 100%, rgba(129, 140, 248, 0.12), transparent 60%),
            #f3f4f6;
          color: #0f172a;
        }

        .tp-home-inner {
          max-width: 1120px;
          width: 100%;
          display: grid;
          grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr);
          gap: 32px;
          align-items: center;
        }

        .tp-home-title {
          font-size: 34px;
          line-height: 1.1;
          font-weight: 800;
          letter-spacing: 0.01em;
        }

        .tp-home-gradient {
          background: linear-gradient(120deg, #38bdf8, #6366f1, #f97316);
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
        }

        .tp-home-subtitle {
          margin-top: 14px;
          font-size: 15px;
          color: #4b5563;
          max-width: 460px;
        }

        .tp-home-subtitle strong {
          color: #111827;
        }

        .tp-home-badges {
          margin-top: 16px;
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          font-size: 11px;
          letter-spacing: 0.16em;
          text-transform: uppercase;
        }

        .tp-pill {
          padding: 6px 12px;
          border-radius: 999px;
          border: 1px solid rgba(148, 163, 184, 0.6);
          background: rgba(255, 255, 255, 0.9);
          display: inline-flex;
          align-items: center;
          gap: 8px;
          color: #4b5563;
          box-shadow:
            0 10px 22px rgba(15, 23, 42, 0.07),
            inset 0 0 0 1px rgba(255, 255, 255, 0.7);
        }

        .tp-pill-dot {
          width: 8px;
          height: 8px;
          border-radius: 999px;
          background: radial-gradient(circle at 30% 0%, #bbf7d0, #22c55e);
          box-shadow: 0 0 8px rgba(34, 197, 94, 0.8);
        }

        .tp-pill-icon {
          font-size: 14px;
        }

        .tp-home-actions {
          margin-top: 24px;
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
          align-items: center;
        }

        .tp-home-primary-btn {
          padding: 10px 22px;
          border-radius: 999px;
          border: none;
          cursor: pointer;
          background: linear-gradient(135deg, #38bdf8, #6366f1, #f97316);
          background-size: 220% 220%;
          color: #f9fafb;
          font-weight: 600;
          font-size: 14px;
          box-shadow:
            0 18px 40px rgba(59, 130, 246, 0.35),
            0 0 0 1px rgba(15, 23, 42, 0.04);
          transition:
            transform 0.16s ease,
            box-shadow 0.16s ease,
            background-position 1.8s ease;
        }

        .tp-home-primary-btn:hover {
          transform: translateY(-1px);
          background-position: 100% 0%;
        }

        .tp-home-secondary-text {
          font-size: 13px;
          color: #6b7280;
        }

        .tp-home-secondary-text span {
          color: #111827;
          font-weight: 500;
        }

        .tp-home-right {
          position: relative;
        }

        .tp-home-orbit {
          position: relative;
          width: 100%;
          max-width: 360px;
          margin: 0 auto;
          aspect-ratio: 1 / 1;
          border-radius: 999px;
          background:
            radial-gradient(circle at 30% 0%, rgba(56, 189, 248, 0.4), transparent 60%),
            radial-gradient(circle at 70% 100%, rgba(251, 146, 60, 0.35), transparent 60%),
            rgba(255, 255, 255, 0.9);
          border: 1px solid rgba(148, 163, 184, 0.6);
          box-shadow:
            0 22px 60px rgba(15, 23, 42, 0.12),
            inset 0 0 0 1px rgba(255, 255, 255, 0.6);
          overflow: hidden;
        }

        .tp-orbit-inner {
          position: absolute;
          inset: 14%;
          border-radius: 999px;
          border: 1px dashed rgba(148, 163, 184, 0.5);
        }

        .tp-orbit-icon {
          position: absolute;
          inset: 32%;
          border-radius: 999px;
          background: radial-gradient(circle at 30% 0%, #eff6ff, #38bdf8, #6366f1);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 40px;
          box-shadow:
            0 24px 40px rgba(59, 130, 246, 0.45),
            inset 0 0 0 1px rgba(255, 255, 255, 0.9);
        }

        .tp-orbit-tag {
          position: absolute;
          left: 50%;
          bottom: 12%;
          transform: translateX(-50%);
          padding: 6px 14px;
          border-radius: 999px;
          border: 1px solid rgba(148, 163, 184, 0.7);
          background: rgba(255, 255, 255, 0.95);
          font-size: 11px;
          letter-spacing: 0.16em;
          text-transform: uppercase;
          color: #6b7280;
          box-shadow: 0 10px 22px rgba(15, 23, 42, 0.1);
        }

        .tp-role-grid {
          margin-top: 22px;
          display: grid;
          gap: 10px;
        }

        .tp-role-card {
          padding: 9px 12px;
          border-radius: 14px;
          background: rgba(255, 255, 255, 0.9);
          border: 1px solid rgba(209, 213, 219, 0.9);
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 12px;
          box-shadow:
            0 14px 28px rgba(15, 23, 42, 0.08),
            inset 0 0 0 1px rgba(255, 255, 255, 0.8);
        }

        .tp-role-badge {
          padding: 3px 8px;
          border-radius: 999px;
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: 0.14em;
        }

        .tp-role-badge.exec {
          background: rgba(56, 189, 248, 0.15);
          color: #0284c7;
        }

        .tp-role-badge.ticket {
          background: rgba(129, 140, 248, 0.18);
          color: #4f46e5;
        }

        .tp-role-badge.admin {
          background: rgba(15, 23, 42, 0.06);
          color: #111827;
        }

        .tp-role-label {
          font-weight: 600;
          color: #111827;
        }

        .tp-role-desc {
          color: #6b7280;
        }

        @media (max-width: 900px) {
          .tp-home-inner {
            grid-template-columns: minmax(0, 1fr);
          }
        }

        @media (max-width: 640px) {
          .tp-home {
            padding-top: 28px;
          }
          .tp-home-title {
            font-size: 26px;
          }
        }
      `}</style>

      <section className="tp-home">
        <div className="tp-home-inner">
          <div>
            <h1 className="tp-home-title">
              One console for{" "}
              <span className="tp-home-gradient">
                flight & ticket enquiries
              </span>
            </h1>
            <p className="tp-home-subtitle">
              Trippens gives your <strong>executive, ticketing staff and admin</strong>{" "}
              a single, clean workspace to raise enquiries, update fares, and
              close tickets fast.
            </p>

            <div className="tp-home-badges">
              <div className="tp-pill">
                <span className="tp-pill-dot" />
                EXECUTIVE · TICKETING · ADMIN
              </div>
              <div className="tp-pill">
                <span className="tp-pill-icon">✈️</span>
                Flight enquiries
              </div>
              <div className="tp-pill">
                <span className="tp-pill-icon">🚆</span>
                Train & ticket desk
              </div>
            </div>

            <div className="tp-home-actions">
              <button
                className="tp-home-primary-btn"
                onClick={() => navigate("/login")}
              >
                Login to Trippens Desk
              </button>
              <span className="tp-home-secondary-text">
                Or continue as <span>executive</span> to raise a new enquiry.
              </span>
            </div>
          </div>

          <div className="tp-home-right">
            <div className="tp-home-orbit">
              <div className="tp-orbit-inner" />
              <div className="tp-orbit-icon">✈️🚆</div>
              <div className="tp-orbit-tag">Glass control panel</div>
            </div>

            <div className="tp-role-grid">
              <div className="tp-role-card">
                <span className="tp-role-badge exec">Executive</span>
                <div>
                  <div className="tp-role-label">Raise enquiry</div>
                  <div className="tp-role-desc">
                    Create flight / ticket enquiries in seconds.
                  </div>
                </div>
              </div>

              <div className="tp-role-card">
                <span className="tp-role-badge ticket">Ticketing staff</span>
                <div>
                  <div className="tp-role-label">Update fare & status</div>
                  <div className="tp-role-desc">
                    Record latest fare, route options and confirmation.
                  </div>
                </div>
              </div>

              <div className="tp-role-card">
                <span className="tp-role-badge admin">Admin</span>
                <div>
                  <div className="tp-role-label">Monitor everything</div>
                  <div className="tp-role-desc">
                    Track SLAs, workloads and overall enquiry flow.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default Home;