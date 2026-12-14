import React, { useEffect, useState } from "react";
import revenueApi from "../../api/revenueApi";
import {
  Wallet,
  TrendingUp,
  DollarSign,
  ArrowDownCircle,
  Clock,
  CheckCircle2,
  AlertCircle,
  CreditCard,
  Building,
  Smartphone,
  Sparkles,
} from "lucide-react";
import "./TeacherRevenuePage.css";

const TeacherRevenuePage = () => {
  const [summary, setSummary] = useState({ balance: 0, totalEarned: 0 });
  const [withdrawals, setWithdrawals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("BKASH");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [summaryRes, withdrawalsRes] = await Promise.all([
        revenueApi.getTeacherSummary(),
        revenueApi.getMyWithdrawals(),
      ]);
      setSummary(summaryRes.data);
      setWithdrawals(withdrawalsRes.data || []);
    } catch (err) {
      console.error("Failed to load revenue data", err);
    } finally {
      setLoading(false);
    }
  };

  const handleWithdraw = async (e) => {
    e.preventDefault();
    const withdrawAmount = parseFloat(amount);
    if (!withdrawAmount || withdrawAmount <= 0) {
      return alert("Please enter a valid amount greater than zero.");
    }
    if (withdrawAmount > summary.balance) {
      return alert(`Insufficient balance. Maximum withdrawable amount is $${summary.balance}.`);
    }

    setSubmitting(true);
    try {
      await revenueApi.requestWithdrawal({ amount: withdrawAmount, method });
      alert("Withdrawal request successfully registered!");
      setAmount("");
      loadData();
    } catch (err) {
      alert(err.response?.data?.message || "Withdrawal request failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="trp-page">
        <div className="trp-loading-box">
          <div className="trp-spinner"></div>
          <p>Loading financial records and earnings...</p>
        </div>
      </div>
    );
  }

  const balance = Number(summary?.balance || 0);
  const totalEarned = Number(summary?.totalEarned || 0);

  return (
    <div className="trp-page">
      <div className="trp-container">
        {/* HEADER */}
        <div className="trp-header">
          <div className="trp-badge">
            <Sparkles size={14} />
            <span>Financials & Settlements</span>
          </div>
          <h1>Revenue & Payout Operations</h1>
          <p>
            Track your student subscription splits, course sales royalties, and request transparent instant withdrawals.
          </p>
        </div>

        {/* METRIC KPI CARDS */}
        <div className="trp-cards-grid">
          <div className="trp-card balance">
            <div className="trp-card-top">
              <span className="trp-card-label">Available for Payout</span>
              <div className="trp-icon-ring balance">
                <Wallet size={20} />
              </div>
            </div>
            <div className="trp-card-value">${balance.toFixed(2)}</div>
            <div className="trp-card-footnote">
              Eligible for instant automated withdrawal
            </div>
          </div>

          <div className="trp-card earned">
            <div className="trp-card-top">
              <span className="trp-card-label">Lifetime Royalties</span>
              <div className="trp-icon-ring earned">
                <TrendingUp size={20} />
              </div>
            </div>
            <div className="trp-card-value">${totalEarned.toFixed(2)}</div>
            <div className="trp-card-footnote">
              Gross platform course enrollments
            </div>
          </div>
        </div>

        {/* TWO COLUMN FORM & HISTORY */}
        <div className="trp-content-split">
          {/* WITHDRAW REQUEST FORM */}
          <div className="trp-panel-card">
            <div className="trp-panel-header">
              <ArrowDownCircle size={20} className="trp-section-icon" />
              <h3>Request Payout</h3>
            </div>
            <p className="trp-panel-sub">
              Settlements are processed within 24 hours to your verified account.
            </p>

            <form onSubmit={handleWithdraw} className="trp-form">
              <div className="trp-field">
                <label>Withdrawal Amount ($ USD)</label>
                <div className="trp-input-wrapper">
                  <span className="trp-currency-symbol">$</span>
                  <input
                    type="number"
                    min="1"
                    max={balance}
                    step="0.01"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="Min $10.00"
                    required
                  />
                </div>
                <span className="trp-field-hint">
                  Max withdrawable: ${balance.toFixed(2)}
                </span>
              </div>

              <div className="trp-field">
                <label>Disbursement Channel</label>
                <select
                  value={method}
                  onChange={(e) => setMethod(e.target.value)}
                  className="trp-select"
                >
                  <option value="BKASH">bKash Mobile Wallet</option>
                  <option value="NAGAD">Nagad Mobile Wallet</option>
                  <option value="BANK">Direct Commercial Bank Wire</option>
                </select>
              </div>

              <button
                type="submit"
                className="trp-btn-submit"
                disabled={submitting || balance <= 0}
              >
                {submitting ? "Processing Request..." : "Request Payout"}
              </button>
            </form>
          </div>

          {/* WITHDRAWAL HISTORY */}
          <div className="trp-panel-card">
            <div className="trp-panel-header">
              <Clock size={20} className="trp-section-icon" />
              <h3>Disbursement History</h3>
            </div>
            <p className="trp-panel-sub">
              Chronological log of all initiated withdrawal requests.
            </p>

            <div className="trp-table-scroll">
              <table className="trp-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Amount</th>
                    <th>Channel</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {withdrawals.length === 0 ? (
                    <tr>
                      <td colSpan="4" className="trp-empty-cell">
                        No withdrawal requests on record yet.
                      </td>
                    </tr>
                  ) : (
                    withdrawals.map((w) => {
                      const st = (w.status || "PENDING").toUpperCase();

                      return (
                        <tr key={w.id}>
                          <td>{new Date(w.requestedAt).toLocaleDateString()}</td>
                          <td className="trp-td-amount">
                            ${Number(w.amount || 0).toFixed(2)}
                          </td>
                          <td>
                            <span className="trp-channel-tag">
                              {w.paymentMethod}
                            </span>
                          </td>
                          <td>
                            <span
                              className={`trp-status-tag ${st.toLowerCase()}`}
                            >
                              {st}
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeacherRevenuePage;
