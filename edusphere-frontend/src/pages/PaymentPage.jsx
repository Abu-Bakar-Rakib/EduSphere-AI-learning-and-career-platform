import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { confirmPayment, enrollCourse } from "../api/studentEnrollmentApi";
import { getCourseDetails } from "../api/courseApi";
import { downloadBlob } from "../utils/downloadFile";
import { Tag } from "lucide-react";
import api from "../api/api";
import "./PaymentPage.css";

const PaymentPage = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [course, setCourse] = useState(null);
  const [activeTab, setActiveTab] = useState("mobile"); // mobile | card
  const [selectedProvider, setSelectedProvider] = useState(null);
  const [isSuccess, setIsSuccess] = useState(false);

  // Coupon state
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponError, setCouponError] = useState(null);
  const [validatingCoupon, setValidatingCoupon] = useState(false);

  useEffect(() => {
    getCourseDetails(courseId).then(async (res) => {
      const c = res.data;
      setCourse(c);
      if (Number(c?.price || 0) === 0) {
        // Free course! Direct enrollment, bypass payment gateway completely
        try {
          await enrollCourse(courseId);
        } catch (e) {
          console.error("Auto free enrollment error:", e);
        }
        navigate(`/course/${courseId}`);
      }
    });
  }, [courseId, navigate]);

  const originalPrice = Number(course?.price || 0);
  const finalPayable = appliedCoupon ? appliedCoupon.discountedPrice : originalPrice;

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    setValidatingCoupon(true);
    setCouponError(null);
    try {
      const res = await api.post("/payments/coupons/validate", {
        code: couponCode.trim(),
        courseId,
      });
      setAppliedCoupon(res.data);
    } catch (err) {
      setAppliedCoupon(null);
      setCouponError(err.response?.data?.error || "Invalid coupon code.");
    } finally {
      setValidatingCoupon(false);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponCode("");
    setCouponError(null);
  };

  const handlePay = async () => {
    if (!selectedProvider) {
      alert("Please select a payment method");
      return;
    }

    try {
      setLoading(true);
      // Simulate real gateway redirection delay
      await new Promise((r) => setTimeout(r, 2000));

      const txId =
        "TXN-" + Math.random().toString(36).substring(2, 11).toUpperCase();

      await confirmPayment(courseId, {
        transactionId: txId,
        method: selectedProvider,
        amount: finalPayable,
      });

      setLoading(false);
      setIsSuccess(true);

      // 🔥 DOWNLOAD INVOICE
      try {
        const invRes = await api.get(`/student/invoices/${courseId}/download`, {
          responseType: "blob",
        });
        downloadBlob(
          invRes.data,
          `Invoice-${course.title.replace(/\s+/g, "-")}.pdf`,
        );
      } catch (err) {
        console.error("Invoice download failed", err);
      }

      // Auto-redirect after showing success
      setTimeout(() => {
        navigate(`/course/${courseId}`);
      }, 3500);
    } catch {
      setLoading(false);
      alert("Payment failed");
    }
  };

  if (!course)
    return (
      <div className="payment-page">
        <p>Loading payment details...</p>
      </div>
    );

  return (
    <div className="payment-page">
      {loading && (
        <div className="payment-loader-overlay">
          <div className="spinner"></div>
          <h3>Verifying Payment with SSLCommerz...</h3>
          <p>Please do not close this window</p>
        </div>
      )}

      {isSuccess && (
        <div className="payment-loader-overlay success">
          <div className="success-icon">✔</div>
          <h3>Payment Successfully Paid!</h3>
          <p>You have been enrolled in the course.</p>
          <p style={{ marginTop: 10, fontSize: "0.8rem", opacity: 0.8 }}>
            Redirecting to course details...
          </p>
        </div>
      )}

      {/* ===== GATEWAY MAIN ===== */}
      <div className="gateway-container">
        <header className="gateway-header">
          <div className="ssl-logo">
            SSL<span>Commerz</span>
          </div>
          <div className="merchant-info">
            <span style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
              Merchant:
            </span>
            <div style={{ fontWeight: "700" }}>EduSphere LMS</div>
          </div>
        </header>

        <nav className="payment-tabs">
          <div
            className={`tab ${activeTab === "mobile" ? "active" : ""}`}
            onClick={() => setActiveTab("mobile")}
          >
            Mobile Banking
          </div>
          <div
            className={`tab ${activeTab === "card" ? "active" : ""}`}
            onClick={() => setActiveTab("card")}
          >
            Debit/Credit Card
          </div>
        </nav>

        <div className="payment-content">
          {activeTab === "mobile" ? (
            <div className="provider-grid">
              <ProviderCard
                name="bKash"
                logo="/images/payments/bkash.png"
                color="#e2136e"
                selected={selectedProvider === "bkash"}
                onClick={() => setSelectedProvider("bkash")}
              />
              <ProviderCard
                name="Nagad"
                logo="/images/payments/nagad.png"
                color="#f7941d"
                selected={selectedProvider === "nagad"}
                onClick={() => setSelectedProvider("nagad")}
              />
              <ProviderCard
                name="Rocket"
                logo="/images/payments/rocket.png"
                color="#8c3394"
                selected={selectedProvider === "rocket"}
                onClick={() => setSelectedProvider("rocket")}
              />
              <ProviderCard
                name="Upay"
                logo="/images/payments/upay.png"
                color="#ffda00"
                selected={selectedProvider === "upay"}
                onClick={() => setSelectedProvider("upay")}
              />
            </div>
          ) : (
            <div className="provider-grid">
              <ProviderCard
                name="Visa"
                logo="/images/payments/visa.svg"
                color="#1a1f71"
                selected={selectedProvider === "visa"}
                onClick={() => setSelectedProvider("visa")}
              />
              <ProviderCard
                name="Mastercard"
                logo="/images/payments/mastercard.svg"
                color="#eb001b"
                selected={selectedProvider === "mastercard"}
                onClick={() => setSelectedProvider("mastercard")}
              />
              <ProviderCard
                name="UnionPay"
                logo="/images/payments/unionpay.svg"
                color="#006c9e"
                selected={selectedProvider === "unionpay"}
                onClick={() => setSelectedProvider("unionpay")}
              />
            </div>
          )}
        </div>

        <footer className="gateway-footer">
          <div className="total-amount">
            <span>Total Payable</span>
            <strong>${finalPayable.toFixed(2)}</strong>
          </div>
          <button className="pay-btn" onClick={handlePay} disabled={loading}>
            Proceed to Pay
          </button>
        </footer>
      </div>

      {/* ===== SUMMARY ===== */}
      <aside className="order-summary">
        <h3>Order Summary</h3>
        <div className="summary-item">
          <span>Course Name</span>
          <span
            style={{ fontWeight: "600", maxWidth: "150px", textAlign: "right" }}
          >
            {course.title}
          </span>
        </div>
        <div className="summary-item">
          <span>Amount</span>
          <span>${originalPrice.toFixed(2)}</span>
        </div>
        {appliedCoupon && (
          <div className="summary-item discount" style={{ color: "#10b981", fontWeight: "600" }}>
            <span>Discount ({appliedCoupon.code})</span>
            <span>-${appliedCoupon.savedAmount.toFixed(2)}</span>
          </div>
        )}
        <div className="summary-item">
          <span>Vat (0%)</span>
          <span>$0.00</span>
        </div>
        <div className="summary-total">
          <span>Total</span>
          <span>${finalPayable.toFixed(2)}</span>
        </div>

        {/* PROMOTIONAL COUPON BOX */}
        <div className="payment-coupon-section" style={{ marginTop: 20, paddingTop: 16, borderTop: "1px dashed var(--border)" }}>
          <label style={{ fontSize: "0.82rem", fontWeight: 700, display: "block", marginBottom: 8, color: "var(--text-main)" }}>
            Have a Promo Code?
          </label>
          <div style={{ display: "flex", gap: 8 }}>
            <input
              type="text"
              placeholder="e.g. PRO2026"
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
              disabled={appliedCoupon !== null}
              style={{
                flex: 1,
                padding: "8px 12px",
                borderRadius: 8,
                border: "1px solid var(--border)",
                background: "var(--bg-main)",
                color: "var(--text-main)",
                fontSize: "0.85rem",
                textTransform: "uppercase",
                letterSpacing: "0.05em",
                outline: "none"
              }}
            />
            {appliedCoupon ? (
              <button
                type="button"
                onClick={handleRemoveCoupon}
                style={{
                  padding: "8px 12px",
                  borderRadius: 8,
                  border: "1px solid #ef4444",
                  background: "transparent",
                  color: "#ef4444",
                  fontSize: "0.82rem",
                  fontWeight: 600,
                  cursor: "pointer"
                }}
              >
                Remove
              </button>
            ) : (
              <button
                type="button"
                onClick={handleApplyCoupon}
                disabled={validatingCoupon || !couponCode.trim()}
                style={{
                  padding: "8px 16px",
                  borderRadius: 8,
                  border: "none",
                  background: "#2563eb",
                  color: "#ffffff",
                  fontSize: "0.82rem",
                  fontWeight: 700,
                  cursor: "pointer"
                }}
              >
                {validatingCoupon ? "..." : "Apply"}
              </button>
            )}
          </div>
          {couponError && (
            <p style={{ color: "#ef4444", fontSize: "0.78rem", marginTop: 6, margin: "6px 0 0" }}>
              {couponError}
            </p>
          )}
          {appliedCoupon && (
            <p style={{ color: "#10b981", fontSize: "0.78rem", marginTop: 6, margin: "6px 0 0", fontWeight: 600 }}>
              ✔ {appliedCoupon.message}
            </p>
          )}
        </div>

        <div
          style={{
            marginTop: 30,
            textAlign: "center",
            fontStyle: "italic",
            fontSize: "0.8rem",
            color: "var(--text-muted)",
          }}
        >
          <p>
            Secure payment provided by SSLCommerz. Your data is encrypted and
            safe.
          </p>
        </div>
      </aside>
    </div>
  );
};

const ProviderCard = ({ name, color, logo, selected, onClick }) => (
  <div
    className={`provider-card ${selected ? "selected" : ""}`}
    onClick={onClick}
  >
    <div className="provider-logo-wrapper">
      {logo ? (
        <img src={logo} alt={name} className="provider-logo-img" />
      ) : (
        <div
          style={{
            width: 44,
            height: 44,
            background: color || "var(--bg-muted)",
            borderRadius: "12px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontWeight: "900",
            fontSize: "0.6rem",
            color: "white",
            boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
          }}
        >
          {name.substring(0, 3).toUpperCase()}
        </div>
      )}
    </div>
    <span className="provider-name">{name}</span>
  </div>
);

export default PaymentPage;
