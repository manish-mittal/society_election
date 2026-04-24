import React, { useState, useEffect } from "react";
import axios from "axios";

const POSTS = ["president", "vice_president", "secretary", "treasurer"];

const prettyPostName = (post) => {
  switch (post) {
    case "president":
      return "President";
    case "vice_president":
      return "Vice President";
    case "secretary":
      return "Secretary";
    case "treasurer":
      return "Treasurer";
    default:
      return post;
  }
};

function App() {
  const [currentFlat, setCurrentFlat] = useState(null);
  const [loginForm, setLoginForm] = useState({ username: "", password: "" });
  const [loginError, setLoginError] = useState("");
  const [candidates, setCandidates] = useState({});
  const [votes, setVotes] = useState({});
  const [statusMessage, setStatusMessage] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem("flatSession");
    if (stored) {
      const parsed = JSON.parse(stored);
      setCurrentFlat(parsed);
    }
  }, []);

  useEffect(() => {
    if (currentFlat) {
      fetchInitialData();
    }
  }, [currentFlat]);

  const fetchInitialData = async () => {
    try {
      const [candRes, myVotesRes] = await Promise.all([
        axios.get("/api/candidates"),
        axios.get(`/api/votes/${currentFlat.id}`)
      ]);
      setCandidates(candRes.data);
      setVotes(myVotesRes.data || {});
    } catch (err) {
      console.error(err);
      setStatusMessage("Failed to load data. Please refresh or try again.");
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError("");
    setStatusMessage("");
    try {
      const res = await axios.post("/api/login", loginForm);
      setCurrentFlat(res.data.flat);
      localStorage.setItem("flatSession", JSON.stringify(res.data.flat));
      setLoginForm({ username: "", password: "" });
    } catch (err) {
      if (err.response && err.response.data && err.response.data.error) {
        setLoginError(err.response.data.error);
      } else {
        setLoginError("Login failed. Please try again.");
      }
    }
  };

  const handleLogout = () => {
    setCurrentFlat(null);
    localStorage.removeItem("flatSession");
    setVotes({});
    setStatusMessage("");
  };

  const handleVoteChange = (post, candidateId) => {
    setVotes((prev) => ({
      ...prev,
      [post]: candidateId
    }));
  };

  const handleSubmitVotes = async (e) => {
    e.preventDefault();
    if (!currentFlat) return;
    setLoading(true);
    setStatusMessage("");
    try {
      await axios.post("/api/vote", {
        flatId: currentFlat.id,
        votes
      });
      setStatusMessage(
        "Your votes have been saved. You can change them anytime before voting closes; only your latest choices will count."
      );
    } catch (err) {
      console.error(err);
      setStatusMessage("Failed to save votes. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (!currentFlat) {
    return (
      <div className="app-container">
        <div className="card">
          <h1>Society Election Voting</h1>
          <p className="subtitle">
            Please login with your flat credentials. Each flat gets one vote per post.
          </p>
          <form onSubmit={handleLogin} className="form">
            <label className="field">
              <span>Flat Username</span>
              <input
                type="text"
                value={loginForm.username}
                onChange={(e) =>
                  setLoginForm({ ...loginForm, username: e.target.value })
                }
                required
              />
            </label>
            <label className="field">
              <span>Password</span>
              <input
                type="password"
                value={loginForm.password}
                onChange={(e) =>
                  setLoginForm({ ...loginForm, password: e.target.value })
                }
                required
              />
            </label>
            {loginError && <div className="error">{loginError}</div>}
            <button type="submit" className="primary-btn">
              Login
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="app-container">
      <div className="card">
        <header className="header">
          <div>
            <h1>Society Election Voting</h1>
            <p className="subtitle">
              Logged in as <strong>{currentFlat.label}</strong>. You can update your
              votes; only your latest submission will be counted.
            </p>
          </div>
          <button className="secondary-btn" onClick={handleLogout}>
            Logout
          </button>
        </header>

        <form onSubmit={handleSubmitVotes} className="form">
          {POSTS.map((postKey) => (
            <section key={postKey} className="post-section">
              <h2>{prettyPostName(postKey)}</h2>
              <p className="helper-text">
                Select exactly one candidate for {prettyPostName(postKey)}.
              </p>
              <div className="options">
                {(candidates[postKey] || []).map((c) => (
                  <label key={c.id} className="option">
                    <input
                      type="radio"
                      name={postKey}
                      value={c.id}
                      checked={votes[postKey] === c.id}
                      onChange={() => handleVoteChange(postKey, c.id)}
                    />
                    <span className="option-label">
                      <span className="option-name">{c.name}</span>
                      {c.flat && (
                        <span className="option-meta">({c.flat})</span>
                      )}
                    </span>
                  </label>
                ))}
              </div>
            </section>
          ))}

          {statusMessage && <div className="status">{statusMessage}</div>}

          <button type="submit" className="primary-btn" disabled={loading}>
            {loading ? "Saving..." : "Submit / Update Votes"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default App;


