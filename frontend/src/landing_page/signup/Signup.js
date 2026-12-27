import React, { useState } from "react";

function Signup() {
  const [phone, setPhone] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (phone.trim().length >= 10) setSubmitted(true);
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
        </div>
        <div className="col-md-5 offset-md-1">
          <h1 className="h2 fw-semibold mb-2">Signup now</h1>
          <p className="text-muted mb-4">Or track your existing application (demo preview).</p>
          {submitted ? (
            <div className="alert alert-success">
              Demo request received for <strong>+91 {phone}</strong>. Connect the backend API to enable live OTP signup.
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <div className="input-group input-group-lg mb-3">
                <span className="input-group-text">+91</span>
                <input
                  type="tel"
                  className="form-control"
                  placeholder="Enter mobile number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
                  required
                  minLength={10}
                />
              </div>
              <button type="submit" className="btn btn-primary btn-lg w-100">
                Get OTP
              </button>
            </form>
          )}
          <p className="small text-muted mt-3">
            By proceeding, you agree to the Zerodha Clone demo terms &amp; privacy policy.
          </p>
        </div>
      </div>
    </div>
  );
}

export default Signup;
