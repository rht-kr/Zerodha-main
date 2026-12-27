import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

const generateOtp = () => String(Math.floor(100000 + Math.random() * 900000));

function Signup() {
  const navigate = useNavigate();
  const [step, setStep] = useState("phone");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [demoOtp, setDemoOtp] = useState("");
  const [enteredOtp, setEnteredOtp] = useState("");
  const [error, setError] = useState("");
  const [resendIn, setResendIn] = useState(0);

  useEffect(() => {
    if (resendIn <= 0) return undefined;
    const timer = setTimeout(() => setResendIn((v) => v - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendIn]);

  const sendDemoOtp = (e) => {
    if (e) e.preventDefault();
    setError("");
    if (phone.length !== 10) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }
    const code = generateOtp();
    setDemoOtp(code);
    setEnteredOtp("");
    setStep("otp");
    setResendIn(30);
  };

  const verifyDemoOtp = (e) => {
    e.preventDefault();
    setError("");
    if (enteredOtp.trim() !== demoOtp) {
      setError("Incorrect demo code. Please enter the 6-digit code shown above.");
      return;
    }
    const session = {
      name: name.trim() || "Demo Investor",
      phone: `+91 ${phone}`,
      signedInAt: new Date().toISOString(),
    };
    localStorage.setItem("zerodha-demo-user", JSON.stringify(session));
    window.dispatchEvent(new Event("zerodha-demo-auth"));
    navigate("/dashboard");
  };

  return (
    <div className="container py-5">
      <div className="row align-items-center py-4 g-5">
        <div className="col-md-6 text-center">
          <img
            src="media/images/homeHero.svg"
            alt="Open a free demat account"
            className="img-fluid"
          />
          <p className="text-muted small mt-3">
            Want to jump straight in?{" "}
            <Link to="/dashboard" className="text-decoration-none fw-semibold">
              Open Trading Dashboard Preview →
            </Link>
          </p>
        </div>

        <div className="col-md-5 offset-md-1">
          <span className="badge text-bg-light border text-primary mb-2">
            Interactive Demo Preview (No SMS Sent)
          </span>
          <h1 className="h2 fw-semibold mb-2">
            {step === "phone" ? "Signup now" : "Verify demo code"}
          </h1>
          <p className="text-muted mb-4">
            {step === "phone"
              ? "Try the complete onboarding flow and launch the interactive Kite-style dashboard."
              : `Enter the local 6-digit demo code for +91 ${phone}.`}
          </p>

          {error && <div className="alert alert-danger py-2">{error}</div>}

          {step === "phone" ? (
            <form onSubmit={sendDemoOtp}>
              <div className="mb-3">
                <label className="form-label small text-muted">Full Name (optional)</label>
                <input
                  type="text"
                  className="form-control form-control-lg"
                  placeholder="e.g. Rohit Kumar"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div className="input-group input-group-lg mb-3">
                <span className="input-group-text">+91</span>
                <input
                  type="tel"
                  className="form-control"
                  placeholder="10-digit mobile number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
                  required
                  minLength={10}
                />
              </div>
              <button type="submit" className="btn btn-primary btn-lg w-100">
                Continue with Demo OTP
              </button>
            </form>
          ) : (
            <form onSubmit={verifyDemoOtp}>
              <div className="alert alert-info d-flex justify-content-between align-items-center py-2">
                <span className="small">Demo OTP (local only, no SMS):</span>
                <strong className="fs-5 font-monospace">{demoOtp}</strong>
              </div>
              <div className="mb-3">
                <label className="form-label small text-muted">Enter 6-digit code</label>
                <input
                  type="text"
                  inputMode="numeric"
                  className="form-control form-control-lg text-center font-monospace"
                  placeholder="• • • • • •"
                  value={enteredOtp}
                  onChange={(e) => setEnteredOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  required
                />
              </div>
              <button type="submit" className="btn btn-primary btn-lg w-100 mb-3">
                Verify &amp; Open Dashboard
              </button>
              <div className="d-flex justify-content-between small">
                <button
                  type="button"
                  className="btn btn-link p-0 text-decoration-none"
                  onClick={() => setStep("phone")}
                >
                  ← Change number
                </button>
                <button
                  type="button"
                  className="btn btn-link p-0 text-decoration-none"
                  disabled={resendIn > 0}
                  onClick={() => sendDemoOtp()}
                >
                  {resendIn > 0 ? `New code in ${resendIn}s` : "Generate new code"}
                </button>
              </div>
            </form>
          )}

          <p className="small text-muted mt-4">
            This demo runs entirely in your browser — phone numbers stay in local storage and are never sent to any server.
          </p>
        </div>
      </div>
    </div>
  );
}

export default Signup;
