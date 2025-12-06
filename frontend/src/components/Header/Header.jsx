
// src/components/Header/Header.jsx
import React from "react";
import { useNavigate, Link } from "react-router-dom";

const Header = () => {
  const navigate = useNavigate();

  return (
    <>
      <style>{`
        .tp-header {
          position: sticky;
          top: 0;
          z-index: 40;
          padding: 10px 0 0 0;
          backdrop-filter: blur(14px);
        }

        .tp-header-inner {
          max-width: 1120px;
          margin: 0 auto;
          padding: 10px 22px;
          border-radius: 999px;
          background:
            radial-gradient(circle at 0% 0%, rgba(56, 189, 248, 0.12), transparent 55%),
            radial-gradient(circle at 100% 100%, rgba(251, 146, 60, 0.12), transparent 55%),
            rgba(255, 255, 255, 0.78);
          border: 1px solid rgba(148, 163, 184, 0.5);
          box-shadow:
            0 18px 40px rgba(15, 23, 42, 0.08),
            inset 0 0 0 1px rgba(255, 255, 255, 0.6);
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 18px;
        }

        .tp-header-left {
          display: flex;
          align-items: center;
          gap: 12px;
          cursor: pointer;
        }

        .tp-logo-icon {
          width: 44px;
          height: 44px;
          border-radius: 999px;
          background: radial-gradient(circle at 30% 0%, #e0f2fe, #38bdf8 40%, #6366f1 100%);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 22px;
          box-shadow:
            0 12px 26px rgba(59, 130, 246, 0.35),
            inset 0 0 0 1px rgba(255, 255, 255, 0.8);
        }

        .tp-logo-text {
          display: flex;
          flex-direction: column;
        }

        .tp-logo-title {
          font-size: 20px;
          font-weight: 800;
          letter-spacing: 0.05em;
          text-transform: uppercase;
          color: #0f172a;
        }

        .tp-logo-subtitle {
          font-size: 11px;
          letter-spacing: 0.16em;
          text-transform: uppercase;
          color: #6b7280;
        }

        .tp-header-nav {
          display: flex;
          align-items: center;
          gap: 18px;
          font-size: 14px;
        }

        .tp-nav-link {
          color: #4b5563;
          text-decoration: none;
          position: relative;
          padding-bottom: 2px;
        }

        .tp-nav-link::after {
          content: "";
          position: absolute;
          left: 0;
          bottom: -3px;
          width: 0;
          height: 2px;
          background: linear-gradient(90deg, #38bdf8, #6366f1);
          border-radius: 999px;
          transition: width 0.2s ease-out;
        }

        .tp-nav-link:hover::after {
          width: 100%;
        }

        .tp-header-right {
          display: flex;
          align-items: center;
          justify-content: flex-end;
          gap: 10px;
        }

        .tp-login-btn {
          padding: 8px 20px;
          border-radius: 999px;
          border: none;
          cursor: pointer;
          background: linear-gradient(135deg, #38bdf8, #6366f1, #f97316);
          background-size: 220% 220%;
          color: #f9fafb;
          font-weight: 600;
          font-size: 14px;
          box-shadow:
            0 14px 30px rgba(59, 130, 246, 0.35),
            0 0 0 1px rgba(15, 23, 42, 0.04);
          transition:
            transform 0.16s ease,
            box-shadow 0.16s ease,
            background-position 1.8s ease;
        }

        .tp-login-btn:hover {
          transform: translateY(-1px);
          background-position: 100% 0%;
          box-shadow:
            0 18px 40px rgba(59, 130, 246, 0.45),
            0 0 0 1px rgba(15, 23, 42, 0.05);
        }

        .tp-login-btn:active {
          transform: translateY(1px) scale(0.98);
        }

        .tp-header-border {
          margin-top: 12px;
          width: 100%;
          height: 3px;
          background: conic-gradient(
            from 0deg,
            #38bdf8,
            #6366f1,
            #f97316,
            #22c55e,
            #38bdf8
          );
          background-size: 200% 200%;
          animation: tp-rotate-line 5s linear infinite;
          mask-image: linear-gradient(to right, transparent, black 12%, black 88%, transparent);
          -webkit-mask-image: linear-gradient(to right, transparent, black 12%, black 88%, transparent);
        }

        @keyframes tp-rotate-line {
          0% {
            background-position: 0% 50%;
          }
          100% {
            background-position: 200% 50%;
          }
        }

        @media (max-width: 768px) {
          .tp-header-inner {
            padding-inline: 14px;
          }
          .tp-logo-subtitle {
            display: none;
          }
          .tp-header-nav {
            display: none;
          }
        }
      `}</style>

      <header className="tp-header">
        <div className="tp-header-inner">
          <div className="tp-header-left" onClick={() => navigate("/")}>
            <div className="tp-logo-icon">✈️🚆</div>
            <div className="tp-logo-text">
              <span className="tp-logo-title">Trippens</span>
              <span className="tp-logo-subtitle">Ticketing Control Desk</span>
            </div>
          </div>

          <nav className="tp-header-nav">
            <Link to="/" className="tp-nav-link">
              Home
            </Link>
          </nav>

          <div className="tp-header-right">
            <button
              className="tp-login-btn"
              onClick={() => navigate("/login")}
            >
              Login
            </button>
          </div>
        </div>

        {/* rotating line under header */}
        <div className="tp-header-border" />
      </header>
    </>
  );
};

export default Header;












// src/components/Header/Header.jsx
// import React from "react";
// import { useNavigate, Link } from "react-router-dom";

// const Header = () => {
//   const navigate = useNavigate();

//   return (
//     <>
//       <style>{`
//         .tp-header {
//           position: sticky;
//           top: 0;
//           z-index: 40;
//           padding: 10px 0 0 0;
//           backdrop-filter: blur(18px);
//         }

//         .tp-header-inner {
//           max-width: 1120px;
//           margin: 0 auto;
//           padding: 10px 22px;
//           border-radius: 999px;
//           background:
//             radial-gradient(circle at 0% 0%, rgba(56, 189, 248, 0.2), transparent 55%),
//             radial-gradient(circle at 100% 100%, rgba(129, 140, 248, 0.22), transparent 55%),
//             rgba(15, 23, 42, 0.9);
//           border: 1px solid rgba(148, 163, 184, 0.7);
//           box-shadow:
//             0 20px 48px rgba(15, 23, 42, 0.85),
//             inset 0 0 0 1px rgba(255, 255, 255, 0.03);
//           display: flex;
//           align-items: center;
//           justify-content: space-between;
//           gap: 18px;
//         }

//         .tp-header-left {
//           display: flex;
//           align-items: center;
//           gap: 12px;
//           cursor: pointer;
//         }

//         .tp-logo-icon {
//           width: 44px;
//           height: 44px;
//           border-radius: 999px;
//           background: radial-gradient(circle at 30% 0%, #e0f2fe, #38bdf8 40%, #6366f1 100%);
//           display: flex;
//           align-items: center;
//           justify-content: center;
//           font-size: 22px;
//           box-shadow:
//             0 14px 28px rgba(37, 99, 235, 0.6),
//             inset 0 0 0 1px rgba(255, 255, 255, 0.7);
//         }

//         .tp-logo-text {
//           display: flex;
//           flex-direction: column;
//         }

//         .tp-logo-title {
//           font-size: 20px;
//           font-weight: 800;
//           letter-spacing: 0.06em;
//           text-transform: uppercase;
//           color: #e5e7eb;
//         }

//         .tp-logo-subtitle {
//           font-size: 11px;
//           letter-spacing: 0.16em;
//           text-transform: uppercase;
//           color: #9ca3af;
//         }

//         .tp-header-nav {
//           display: flex;
//           align-items: center;
//           gap: 18px;
//           font-size: 14px;
//         }

//         .tp-nav-link {
//           color: #e5e7eb;
//           text-decoration: none;
//           position: relative;
//           padding-bottom: 2px;
//         }

//         .tp-nav-link::after {
//           content: "";
//           position: absolute;
//           left: 0;
//           bottom: -3px;
//           width: 0;
//           height: 2px;
//           background: linear-gradient(90deg, #38bdf8, #a855f7);
//           border-radius: 999px;
//           transition: width 0.2s ease-out;
//         }

//         .tp-nav-link:hover::after {
//           width: 100%;
//         }

//         .tp-header-right {
//           display: flex;
//           align-items: center;
//           justify-content: flex-end;
//           gap: 10px;
//         }

//         .tp-login-btn {
//           padding: 8px 20px;
//           border-radius: 999px;
//           border: none;
//           cursor: pointer;
//           background: linear-gradient(135deg, #38bdf8, #6366f1, #f97316);
//           background-size: 220% 220%;
//           color: #0b1120;
//           font-weight: 700;
//           font-size: 14px;
//           box-shadow:
//             0 16px 34px rgba(59, 130, 246, 0.65),
//             0 0 0 1px rgba(15, 23, 42, 0.95);
//           transition:
//             transform 0.16s ease,
//             box-shadow 0.16s ease,
//             background-position 1.8s ease;
//         }

//         .tp-login-btn:hover {
//           transform: translateY(-1px);
//           background-position: 100% 0%;
//           box-shadow:
//             0 20px 46px rgba(59, 130, 246, 0.8),
//             0 0 0 1px rgba(15, 23, 42, 0.95);
//         }

//         .tp-login-btn:active {
//           transform: translateY(1px) scale(0.98);
//         }

//         .tp-header-border {
//           margin-top: 12px;
//           width: 100%;
//           height: 3px;
//           background: conic-gradient(
//             from 0deg,
//             #38bdf8,
//             #6366f1,
//             #f97316,
//             #22c55e,
//             #38bdf8
//           );
//           background-size: 200% 200%;
//           animation: tp-rotate-line 5s linear infinite;
//           mask-image: linear-gradient(to right, transparent, black 12%, black 88%, transparent);
//           -webkit-mask-image: linear-gradient(to right, transparent, black 12%, black 88%, transparent);
//         }

//         @keyframes tp-rotate-line {
//           0% {
//             background-position: 0% 50%;
//           }
//           100% {
//             background-position: 200% 50%;
//           }
//         }

//         @media (max-width: 768px) {
//           .tp-header-inner {
//             padding-inline: 14px;
//           }
//           .tp-logo-subtitle {
//             display: none;
//           }
//           .tp-header-nav {
//             display: none;
//           }
//         }
//       `}</style>

//       <header className="tp-header">
//         <div className="tp-header-inner">
//           <div className="tp-header-left" onClick={() => navigate("/")}>
//             <div className="tp-logo-icon">✈️🚆</div>
//             <div className="tp-logo-text">
//               <span className="tp-logo-title">Trippens</span>
//               <span className="tp-logo-subtitle">Ticketing Control Desk</span>
//             </div>
//           </div>

//           <nav className="tp-header-nav">
//             <Link to="/" className="tp-nav-link">
//               Home
//             </Link>
//           </nav>

//           <div className="tp-header-right">
//             <button
//               className="tp-login-btn"
//               onClick={() => navigate("/login")}
//             >
//               Login
//             </button>
//           </div>
//         </div>

//         <div className="tp-header-border" />
//       </header>
//     </>
//   );
// };

// export default Header;
