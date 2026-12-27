import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

const INITIAL_WATCHLIST = [
  { symbol: "RELIANCE", price: 2942.5, change: 1.42 },
  { symbol: "TCS", price: 4128.0, change: -0.38 },
  { symbol: "INFY", price: 1894.25, change: 0.91 },
  { symbol: "HDFCBANK", price: 1712.8, change: 0.65 },
  { symbol: "ITC", price: 486.4, change: -0.22 },
  { symbol: "TATAMOTORS", price: 912.6, change: 2.15 },
];

const INITIAL_HOLDINGS = [
  { symbol: "RELIANCE", qty: 5, avg: 2780.0, ltp: 2942.5 },
  { symbol: "TCS", qty: 3, avg: 3960.0, ltp: 4128.0 },
  { symbol: "INFY", qty: 8, avg: 1755.0, ltp: 1894.25 },
  { symbol: "HDFCBANK", qty: 10, avg: 1645.0, ltp: 1712.8 },
];

const STORE_KEY = "zerodha-demo-portfolio";

const loadState = () => {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // Ignore storage error
  }
  return { holdings: INITIAL_HOLDINGS, orders: [] };
};

const loadUser = () => {
  try {
    return JSON.parse(localStorage.getItem("zerodha-demo-user") || "null");
  } catch {
    return null;
  }
};

function Dashboard() {
  const navigate = useNavigate();
  const [user] = useState(loadUser);
  const [portfolio, setPortfolio] = useState(loadState);
  const [orderForm, setOrderForm] = useState({ symbol: "RELIANCE", qty: 1, mode: "BUY" });
  const [notice, setNotice] = useState("");

  const persist = (next) => {
    setPortfolio(next);
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage error
    }
  };

  const summary = useMemo(() => {
    const invested = portfolio.holdings.reduce((sum, h) => sum + h.qty * h.avg, 0);
    const current = portfolio.holdings.reduce((sum, h) => sum + h.qty * h.ltp, 0);
    const pnl = current - invested;
    const pnlPct = invested > 0 ? (pnl / invested) * 100 : 0;
    return { invested, current, pnl, pnlPct };
  }, [portfolio.holdings]);

  const placeOrder = (e) => {
    e.preventDefault();
    const stock = INITIAL_WATCHLIST.find((s) => s.symbol === orderForm.symbol);
    const qty = Math.max(1, Math.floor(Number(orderForm.qty) || 1));
    if (!stock) return;

    const holdings = portfolio.holdings.map((h) => ({ ...h }));
    const idx = holdings.findIndex((h) => h.symbol === stock.symbol);

    if (orderForm.mode === "BUY") {
      if (idx >= 0) {
        const existing = holdings[idx];
        const totalQty = existing.qty + qty;
        existing.avg = (existing.qty * existing.avg + qty * stock.price) / totalQty;
        existing.qty = totalQty;
        existing.ltp = stock.price;
      } else {
        holdings.push({ symbol: stock.symbol, qty, avg: stock.price, ltp: stock.price });
      }
    } else {
      if (idx < 0 || holdings[idx].qty < qty) {
        setNotice(`Not enough ${stock.symbol} shares to sell.`);
        return;
      }
      holdings[idx].qty -= qty;
      if (holdings[idx].qty === 0) holdings.splice(idx, 1);
    }

    const order = {
      id: Date.now(),
      symbol: stock.symbol,
      mode: orderForm.mode,
      qty,
      price: stock.price,
      time: new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }),
    };

    persist({ holdings, orders: [order, ...portfolio.orders].slice(0, 12) });
    setNotice(`${order.mode} order executed (demo): ${qty} ${stock.symbol} @ ₹${stock.price.toFixed(2)}`);
  };

  const resetDemo = () => {
    persist({ holdings: INITIAL_HOLDINGS, orders: [] });
    setNotice("Demo portfolio reset to defaults.");
  };

  const signOut = () => {
    localStorage.removeItem("zerodha-demo-user");
    window.dispatchEvent(new Event("zerodha-demo-auth"));
    navigate("/signup");
  };

  const fmt = (n) => `₹${n.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

  return (
    <div className="container py-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4 pb-3 border-bottom">
        <div>
          <span className="badge text-bg-warning mb-1">DEMO DATA — SIMULATED PREVIEW</span>
          <h1 className="h3 mb-0">Hi, {user?.name || "Demo Investor"}</h1>
          {user?.phone && <small className="text-muted">Demo session: {user.phone}</small>}
        </div>
        <div className="d-flex gap-2">
          <button type="button" className="btn btn-outline-secondary btn-sm" onClick={resetDemo}>
            Reset Demo
          </button>
          <button type="button" className="btn btn-outline-danger btn-sm" onClick={signOut}>
            Sign Out
          </button>
        </div>
      </div>

      {notice && (
        <div className="alert alert-info py-2 d-flex justify-content-between align-items-center">
          <span className="small">{notice}</span>
          <button type="button" className="btn-close btn-sm" onClick={() => setNotice("")} aria-label="Close" />
        </div>
      )}

      <div className="row g-3 mb-4">
        <div className="col-md-4">
          <div className="card h-100 shadow-sm border-0 bg-light">
            <div className="card-body">
              <div className="small text-muted">Invested Value</div>
              <div className="h4 mb-0 fw-semibold">{fmt(summary.invested)}</div>
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card h-100 shadow-sm border-0 bg-light">
            <div className="card-body">
              <div className="small text-muted">Current Value</div>
              <div className="h4 mb-0 fw-semibold">{fmt(summary.current)}</div>
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card h-100 shadow-sm border-0 bg-light">
            <div className="card-body">
              <div className="small text-muted">Total P&amp;L</div>
              <div className={`h4 mb-0 fw-semibold ${summary.pnl >= 0 ? "text-success" : "text-danger"}`}>
                {summary.pnl >= 0 ? "+" : ""}
                {fmt(summary.pnl)} ({summary.pnlPct.toFixed(2)}%)
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="row g-4">
        <div className="col-lg-4">
          <div className="card shadow-sm mb-4">
            <div className="card-header bg-white fw-semibold">Watchlist</div>
            <ul className="list-group list-group-flush">
              {INITIAL_WATCHLIST.map((stock) => (
                <li
                  key={stock.symbol}
                  className="list-group-item d-flex justify-content-between align-items-center"
                >
                  <div>
                    <div className="fw-semibold">{stock.symbol}</div>
                    <small className={stock.change >= 0 ? "text-success" : "text-danger"}>
                      {stock.change >= 0 ? "+" : ""}
                      {stock.change}%
                    </small>
                  </div>
                  <div className="text-end">
                    <div className="fw-semibold">₹{stock.price.toFixed(2)}</div>
                    <div className="btn-group btn-group-sm mt-1">
                      <button
                        type="button"
                        className="btn btn-outline-primary"
                        onClick={() => setOrderForm({ symbol: stock.symbol, qty: 1, mode: "BUY" })}
                      >
                        Buy
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline-danger"
                        onClick={() => setOrderForm({ symbol: stock.symbol, qty: 1, mode: "SELL" })}
                      >
                        Sell
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="card shadow-sm">
            <div className="card-header bg-white fw-semibold">Quick Demo Order</div>
            <div className="card-body">
              <form onSubmit={placeOrder}>
                <div className="mb-2">
                  <label className="form-label small text-muted">Stock</label>
                  <select
                    className="form-select"
                    value={orderForm.symbol}
                    onChange={(e) => setOrderForm({ ...orderForm, symbol: e.target.value })}
                  >
                    {INITIAL_WATCHLIST.map((s) => (
                      <option key={s.symbol} value={s.symbol}>
                        {s.symbol} — ₹{s.price.toFixed(2)}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="row g-2 mb-3">
                  <div className="col-6">
                    <label className="form-label small text-muted">Action</label>
                    <select
                      className="form-select"
                      value={orderForm.mode}
                      onChange={(e) => setOrderForm({ ...orderForm, mode: e.target.value })}
                    >
                      <option value="BUY">BUY</option>
                      <option value="SELL">SELL</option>
                    </select>
                  </div>
                  <div className="col-6">
                    <label className="form-label small text-muted">Qty</label>
                    <input
                      type="number"
                      min="1"
                      max="1000"
                      className="form-control"
                      value={orderForm.qty}
                      onChange={(e) => setOrderForm({ ...orderForm, qty: e.target.value })}
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className={`btn w-100 ${orderForm.mode === "BUY" ? "btn-primary" : "btn-danger"}`}
                >
                  Place Demo {orderForm.mode} Order
                </button>
              </form>
            </div>
          </div>
        </div>

        <div className="col-lg-8">
          <div className="card shadow-sm mb-4">
            <div className="card-header bg-white fw-semibold">
              Holdings ({portfolio.holdings.length})
            </div>
            <div className="table-responsive">
              <table className="table table-hover mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Instrument</th>
                    <th className="text-end">Qty</th>
                    <th className="text-end">Avg</th>
                    <th className="text-end">LTP</th>
                    <th className="text-end">P&amp;L</th>
                  </tr>
                </thead>
                <tbody>
                  {portfolio.holdings.map((h) => {
                    const pnl = (h.ltp - h.avg) * h.qty;
                    return (
                      <tr key={h.symbol}>
                        <td className="fw-semibold">{h.symbol}</td>
                        <td className="text-end">{h.qty}</td>
                        <td className="text-end">₹{h.avg.toFixed(2)}</td>
                        <td className="text-end">₹{h.ltp.toFixed(2)}</td>
                        <td className={`text-end fw-semibold ${pnl >= 0 ? "text-success" : "text-danger"}`}>
                          {pnl >= 0 ? "+" : ""}
                          ₹{pnl.toFixed(2)}
                        </td>
                      </tr>
                    );
                  })}
                  {portfolio.holdings.length === 0 && (
                    <tr>
                      <td colSpan={5} className="text-center text-muted py-4">
                        No holdings yet. Place a demo BUY order from the Watchlist.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="card shadow-sm">
            <div className="card-header bg-white fw-semibold">
              Recent Demo Orders ({portfolio.orders.length})
            </div>
            <div className="table-responsive">
              <table className="table mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Time</th>
                    <th>Type</th>
                    <th>Stock</th>
                    <th className="text-end">Qty</th>
                    <th className="text-end">Price</th>
                  </tr>
                </thead>
                <tbody>
                  {portfolio.orders.map((o) => (
                    <tr key={o.id}>
                      <td className="text-muted small">{o.time}</td>
                      <td>
                        <span className={`badge ${o.mode === "BUY" ? "text-bg-primary" : "text-bg-danger"}`}>
                          {o.mode}
                        </span>
                      </td>
                      <td className="fw-semibold">{o.symbol}</td>
                      <td className="text-end">{o.qty}</td>
                      <td className="text-end">₹{o.price.toFixed(2)}</td>
                    </tr>
                  ))}
                  {portfolio.orders.length === 0 && (
                    <tr>
                      <td colSpan={5} className="text-center text-muted py-4">
                        No demo orders yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
