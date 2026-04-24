## Society Voting Web App

This is a simple full-stack web application for apartment-society elections.

- **Posts**: President, Vice President, Secretary, Treasurer
- **Flats**: 76 flat logins (stored in a JSON file so you can edit later)
- **Rules**:
  - Each flat can vote **one candidate per post**.
  - If a flat votes again, their **previous votes are overwritten**.
  - Votes are stored in a text/JSON file on the server.
  - An **API with a pre-defined token** returns aggregated vote counts per post and candidate.

### Project structure

- `package.json`: root scripts to run client and server together.
- `client/`: React frontend (Vite + React).
- `server/`: Node + Express backend, serving APIs and storing votes.

### Getting started

1. **Install dependencies**

   ```bash
   npm install
   cd client && npm install
   cd ../server && npm install
   ```

2. **Run in development**

   From the project root:

   ```bash
   npm run dev
   ```

   - Client runs at `http://localhost:5173` (default Vite port).
   - Server runs at `http://localhost:4000`.

3. **Build client**

   ```bash
   cd client
   npm run build
   ```

### Configuration

- **Flat logins**: `server/data/flats.json`
  - Contains 76 flat login entries you can edit (usernames/passwords).
- **Candidates**: `server/data/candidates.json`
  - Configure names and IDs for each post.
- **Votes storage file**: `server/data/votes.json`
  - Created and updated automatically as users vote.
- **Results API token**: `server/config.js`
  - Change `RESULTS_API_TOKEN` to any random string you like.

### Results API

- **Endpoint**: `GET /api/results?token=YOUR_TOKEN`
- **Returns**: aggregated vote counts per post and candidate.

You can use this API from any script or dashboard by providing the correct token.


