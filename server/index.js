import express from "express";
import cors from "cors";
import fs from "fs";
import path from "path";
import {
  RESULTS_API_TOKEN,
  DATA_DIR,
  FLATS_FILE,
  CANDIDATES_FILE,
  VOTES_FILE
} from "./config.js";

const app = express();
const PORT = 4000;

app.use(cors());
app.use(express.json());

const ensureDataDir = () => {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(VOTES_FILE)) {
    fs.writeFileSync(VOTES_FILE, JSON.stringify({}, null, 2), "utf-8");
  }
};

const readJsonFile = (filePath, fallback) => {
  try {
    const abs = path.resolve(filePath);
    if (!fs.existsSync(abs)) return fallback;
    const raw = fs.readFileSync(abs, "utf-8");
    return raw ? JSON.parse(raw) : fallback;
  } catch (err) {
    console.error(`Failed to read JSON file ${filePath}`, err);
    return fallback;
  }
};

const writeJsonFile = (filePath, data) => {
  const abs = path.resolve(filePath);
  fs.writeFileSync(abs, JSON.stringify(data, null, 2), "utf-8");
};

ensureDataDir();

app.post("/api/login", (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) {
    return res.status(400).json({ error: "Username and password are required." });
  }
  const flats = readJsonFile(FLATS_FILE, []);
  const flat = flats.find(
    (f) => f.username === username && f.password === password
  );
  if (!flat) {
    return res.status(401).json({ error: "Invalid credentials." });
  }
  return res.json({
    flat: {
      id: flat.id,
      label: flat.label || flat.username
    }
  });
});

app.get("/api/candidates", (req, res) => {
  const candidates = readJsonFile(CANDIDATES_FILE, {});
  res.json(candidates);
});

app.get("/api/votes/:flatId", (req, res) => {
  const flatId = String(req.params.flatId);
  const votesByFlat = readJsonFile(VOTES_FILE, {});
  const existing = votesByFlat[flatId] || null;
  res.json(existing);
});

app.post("/api/vote", (req, res) => {
  const { flatId, votes } = req.body || {};
  if (!flatId || !votes) {
    return res
      .status(400)
      .json({ error: "flatId and votes object are required." });
  }

  const flats = readJsonFile(FLATS_FILE, []);
  const flatExists = flats.some((f) => String(f.id) === String(flatId));
  if (!flatExists) {
    return res.status(400).json({ error: "Unknown flat ID." });
  }

  const votesByFlat = readJsonFile(VOTES_FILE, {});
  votesByFlat[String(flatId)] = votes;
  writeJsonFile(VOTES_FILE, votesByFlat);

  res.json({ success: true });
});

app.get("/api/results", (req, res) => {
  const token = req.query.token;
  if (!token || token !== RESULTS_API_TOKEN) {
    return res.status(403).json({ error: "Invalid or missing token." });
  }

  const candidates = readJsonFile(CANDIDATES_FILE, {});
  const votesByFlat = readJsonFile(VOTES_FILE, {});

  const aggregated = {};

  Object.keys(candidates).forEach((postKey) => {
    aggregated[postKey] = {};
    candidates[postKey].forEach((c) => {
      aggregated[postKey][c.id] = 0;
    });
  });

  Object.values(votesByFlat).forEach((flatVotes) => {
    if (!flatVotes || typeof flatVotes !== "object") return;
    Object.entries(flatVotes).forEach(([postKey, candidateId]) => {
      if (
        aggregated[postKey] &&
        typeof aggregated[postKey][candidateId] === "number"
      ) {
        aggregated[postKey][candidateId] += 1;
      }
    });
  });

  res.json({
    aggregated,
    candidates
  });
});

app.listen(PORT, () => {
  console.log(`Voting server running on http://localhost:${PORT}`);
});


