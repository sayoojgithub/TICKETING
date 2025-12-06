// src/pages/Login.jsx
import React, { useState, useContext } from "react";
import API from "../api"; // adjust path if different
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
const Login = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState("");
 const [showPassword, setShowPassword] = useState(false);


  const navigate = useNavigate();
  const { fetchUser } = useContext(AuthContext);

    



  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await API.post("/auth/login", {
        username,
        password,
      });
     await fetchUser();
      // res.data => { message, role }
      console.log("Login success:", res.data);
       // Example: redirect based on role
      if (res.data.role === "admin") {
        navigate("/adminDashboard");
        
      } else if (res.data.role === "executive") {
         navigate("/executiveDashboard");
        
      } else if (res.data.role === "ticketingstaff") {
        navigate("/ticketingDashboard")
        
      } else if (res.data.role === "ticketingsales") {
       navigate("/ticketingsalesdashboard");
      }else {
        alert("Login successful");
      }
    
    } catch (err) {
      console.error(err);
      if (err.response?.data?.message) {
        setError(err.response.data.message);
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{`
        .tp-login-page {
          min-height: calc(100vh - 150px);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 40px 16px 20px 16px;
          background:
            radial-gradient(circle at 0% 0%, rgba(56, 189, 248, 0.15), transparent 55%),
            radial-gradient(circle at 100% 0%, rgba(251, 146, 60, 0.12), transparent 60%),
            #f3f4f6;
          color: #0f172a;
        }

        .tp-login-card {
          width: 100%;
          max-width: 420px;
          padding: 32px 28px;
          border-radius: 22px;
          background:
            radial-gradient(circle at 0% 0%, rgba(56, 189, 248, 0.14), transparent 55%),
            radial-gradient(circle at 100% 100%, rgba(129, 140, 248, 0.16), transparent 55%),
            rgba(255, 255, 255, 0.92);
          border: 1px solid rgba(148, 163, 184, 0.6);
          box-shadow:
            0 20px 50px rgba(15, 23, 42, 0.12),
            inset 0 0 0 1px rgba(255, 255, 255, 0.7);
          backdrop-filter: blur(16px);
          animation: tp-fade-in 0.35s ease-out;
        }

        @keyframes tp-fade-in {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .tp-login-title {
          font-size: 26px;
          font-weight: 800;
          text-align: center;
          margin-bottom: 6px;
          background: linear-gradient(120deg, #38bdf8, #6366f1, #f97316);
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
        }

        .tp-login-subtitle {
          text-align: center;
          color: #6b7280;
          font-size: 14px;
          margin-bottom: 28px;
        }

        .tp-form-group {
          display: flex;
          flex-direction: column;
          margin-bottom: 18px;
          gap: 6px;
        }

        .tp-label {
          font-size: 13px;
          letter-spacing: 0.03em;
          color: #4b5563;
          text-transform: uppercase;
        }

        .tp-input {
          width: 100%;
          padding: 12px 14px;
          border-radius: 12px;
          border: 1px solid rgba(148, 163, 184, 0.7);
          background: rgba(249, 250, 251, 0.9);
          color: #0f172a;
          font-size: 14px;
          outline: none;
          transition: border 0.2s ease, box-shadow 0.2s ease, background 0.2s ease;
        }

        .tp-input::placeholder {
          color: #9ca3af;
        }

        .tp-input:focus {
          border-color: #38bdf8;
          box-shadow: 0 0 0 3px rgba(56, 189, 248, 0.25);
          background: #ffffff;
        }

        .tp-login-btn {
          width: 100%;
          padding: 12px;
          margin-top: 8px;
          border-radius: 12px;
          border: none;
          cursor: pointer;
          background: linear-gradient(135deg, #38bdf8, #6366f1, #f97316);
          background-size: 220% 220%;
          font-size: 15px;
          font-weight: 600;
          color: #f9fafb;
          box-shadow:
            0 16px 34px rgba(59, 130, 246, 0.35),
            0 0 0 1px rgba(15, 23, 42, 0.03);
          transition:
            transform 0.16s ease,
            background-position 1.8s ease,
            box-shadow 0.16s ease;
        }

        .tp-login-btn:hover {
          transform: translateY(-1px);
          background-position: 100% 0%;
        }

        .tp-login-btn:active {
          transform: translateY(1px) scale(0.98);
        }

        .tp-error {
          margin-bottom: 10px;
          padding: 8px 10px;
          border-radius: 10px;
          background: rgba(248, 113, 113, 0.1);
          color: #b91c1c;
          font-size: 13px;
        }
        .tp-password-wrapper {
  position: relative;
  width: 100%;
}

.tp-password-input {
  padding-right: 45px !important; /* space for the eye icon */
}

.tp-eye-icon {
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  cursor: pointer;
  color: #6b7280;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  width: 28px;
  transition: color 0.2s ease;
}

.tp-eye-icon:hover {
  color: #0f172a;
}

      `}</style>

      <section className="tp-login-page">
        <div className="tp-login-card">
          <h2 className="tp-login-title">Welcome Back</h2>
          <p className="tp-login-subtitle">
            Login to your Trippens workspace
          </p>

          {error && <div className="tp-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="tp-form-group">
              <label className="tp-label">Username</label>
              <input
                type="text"
                placeholder="Enter username"
                className="tp-input"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>

            {/* <div className="tp-form-group">
              <label className="tp-label">Password</label>
              <input
                type="password"
                placeholder="Enter password"
                className="tp-input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div> */}
          <div className="tp-form-group">
  <label className="tp-label">Password</label>

  <div className="tp-password-wrapper">
    <input
      type={showPassword ? "text" : "password"}
      placeholder="Enter password"
      className="tp-input tp-password-input"
      value={password}
      onChange={(e) => setPassword(e.target.value)}
    />

    <span
      className="tp-eye-icon"
      onClick={() => setShowPassword(!showPassword)}
    >
      {showPassword ? (
        // Eye-off SVG
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="20"
          height="20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          viewBox="0 0 24 24"
        >
          <path d="M17.94 17.94A10.94 10.94 0 0112 20C7 20 2.73 16.11 1 12c.54-1.25 1.3-2.42 2.24-3.46M9.88 9.88A3 3 0 0114.12 14.12M6.12 6.12A10.94 10.94 0 0112 4c5 0 9.27 3.89 11 8a10.94 10.94 0 01-1.67 2.63M1 1l22 22" />
        </svg>
      ) : (
        // Eye SVG
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="20"
          height="20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          viewBox="0 0 24 24"
        >
          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      )}
    </span>
  </div>
</div>



            <button className="tp-login-btn" type="submit" disabled={loading}>
              {loading ? "Logging in..." : "Login"}
            </button>
          </form>
        </div>
      </section>
    </>
  );
};

export default Login;