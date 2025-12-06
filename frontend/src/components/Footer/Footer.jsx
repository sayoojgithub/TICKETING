
// src/components/Footer/Footer.jsx
import React from "react";

const Footer = () => {
  return (
    <>
      <style>{`
        .tp-footer {
          margin-top: 32px;
        }

        .tp-footer-border {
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
          animation: tp-footer-rotate 5s linear infinite;
          mask-image: linear-gradient(to right, transparent, black 12%, black 88%, transparent);
          -webkit-mask-image: linear-gradient(to right, transparent, black 12%, black 88%, transparent);
        }

        @keyframes tp-footer-rotate {
          0% {
            background-position: 200% 50%;
          }
          100% {
            background-position: 0% 50%;
          }
        }

        .tp-footer-inner {
          max-width: 1120px;
          margin: 0 auto;
          padding: 16px 22px 26px 22px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 14px;
          color: #6b7280;
          font-size: 13px;
        }

        .tp-footer-left span:first-child {
          color: #0f172a;
          font-weight: 600;
        }

        .tp-footer-badge {
          padding: 6px 14px;
          border-radius: 999px;
          border: 1px solid rgba(148, 163, 184, 0.6);
          background:
            radial-gradient(circle at 0% 0%, rgba(56, 189, 248, 0.16), transparent 55%),
            rgba(255, 255, 255, 0.9);
          font-size: 12px;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          box-shadow:
            0 10px 22px rgba(15, 23, 42, 0.08),
            inset 0 0 0 1px rgba(255, 255, 255, 0.7);
        }

        .tp-footer-dot {
          width: 8px;
          height: 8px;
          border-radius: 999px;
          background: radial-gradient(circle at 30% 0%, #bbf7d0, #22c55e);
          box-shadow: 0 0 8px rgba(34, 197, 94, 0.8);
        }

        @media (max-width: 768px) {
          .tp-footer-inner {
            flex-direction: column;
            align-items: flex-start;
          }
        }
      `}</style>

      <footer className="tp-footer">
        {/* rotating border above footer */}
        <div className="tp-footer-border" />

        <div className="tp-footer-inner">
          <div className="tp-footer-left">
            <span>Trippens</span> ·{" "}
            <span>Flight & ticketing enquiry hub</span>
          </div>

          <div className="tp-footer-right">
            <div className="tp-footer-badge">
              <span className="tp-footer-dot" />
              <span>Executive · Ticketing · Admin workspace</span>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
};

export default Footer;





// src/components/Footer/Footer.jsx
// import React from "react";

// const Footer = () => {
//   return (
//     <>
//       <style>{`
//         .tp-footer {
//           margin-top: 32px;
//         }

//         .tp-footer-border {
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
//           animation: tp-footer-rotate 5s linear infinite;
//           mask-image: linear-gradient(to right, transparent, black 12%, black 88%, transparent);
//           -webkit-mask-image: linear-gradient(to right, transparent, black 12%, black 88%, transparent);
//         }

//         @keyframes tp-footer-rotate {
//           0% {
//             background-position: 200% 50%;
//           }
//           100% {
//             background-position: 0% 50%;
//           }
//         }

//         .tp-footer-inner {
//           max-width: 1120px;
//           margin: 0 auto;
//           padding: 16px 22px 26px 22px;
//           display: flex;
//           align-items: center;
//           justify-content: space-between;
//           gap: 14px;
//           color: #9ca3af;
//           font-size: 13px;
//         }

//         .tp-footer-left span:first-child {
//           color: #e5e7eb;
//           font-weight: 600;
//         }

//         .tp-footer-badge {
//           padding: 6px 14px;
//           border-radius: 999px;
//           border: 1px solid rgba(148, 163, 184, 0.7);
//           background:
//             radial-gradient(circle at 0% 0%, rgba(56, 189, 248, 0.15), transparent 55%),
//             rgba(15, 23, 42, 0.95);
//           font-size: 12px;
//           display: inline-flex;
//           align-items: center;
//           gap: 6px;
//           box-shadow:
//             0 12px 26px rgba(15, 23, 42, 0.85),
//             inset 0 0 0 1px rgba(255, 255, 255, 0.04);
//         }

//         .tp-footer-dot {
//           width: 8px;
//           height: 8px;
//           border-radius: 999px;
//           background: radial-gradient(circle at 30% 0%, #bbf7d0, #22c55e);
//           box-shadow: 0 0 8px rgba(34, 197, 94, 0.9);
//         }

//         @media (max-width: 768px) {
//           .tp-footer-inner {
//             flex-direction: column;
//             align-items: flex-start;
//           }
//         }
//       `}</style>

//       <footer className="tp-footer">
//         <div className="tp-footer-border" />

//         <div className="tp-footer-inner">
//           <div className="tp-footer-left">
//             <span>Trippens</span> ·{" "}
//             <span>Flight & ticketing enquiry hub</span>
//           </div>

//           <div className="tp-footer-right">
//             <div className="tp-footer-badge">
//               <span className="tp-footer-dot" />
//               <span>Executive · Ticketing · Admin workspace</span>
//             </div>
//           </div>
//         </div>
//       </footer>
//     </>
//   );
// };

// export default Footer;
