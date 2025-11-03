const jsonServer = require("json-server");
const https = require("https");
const http = require("http");
const fs = require("fs");
const crypto = require("node:crypto");
const path = require("path");
const {
  generateAccessToken,
  generateRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
  extractToken,
} = require("./tokenUtils");

const server = jsonServer.create();
const router = jsonServer.router(path.join(__dirname, "db.json"));
const middlewares = jsonServer.defaults();

const db = router.db;

server.use((req, res, next) => {
  console.log(`\n📱 [${new Date().toISOString()}] ${req.method} ${req.url}`);
  if (req.headers.authorization) {
    console.log(`   🔑 Auth: ${req.headers.authorization.substring(0, 50)}...`);
  }
  next();
});

// Body parser
server.use(jsonServer.bodyParser);

// ======================
// AUTHENTICATION ROUTES
// ======================

/**
 * POST /api/auth/login
 * Login with email
 */
server.post("/api/v1/auth/login", (req, res) => {
  console.log("Login attempt:", req.body);

  const { email } = req.body;

  if (!email) {
    return res.status(400).json({
      success: false,
    });
  }

  let users = db.get("users").value();
  let user = users.find((u) => u.email === email);

  if (!user) {
    db.get("users").push({ id: crypto.randomUUID(), email }).write();
  }

  users = db.get("users").value();
  user = users.find((u) => u.email === email);
  const accessTokenData = generateAccessToken(user);
  const refreshTokenData = generateRefreshToken(user);

  db.get("refreshTokens")
    .push({
      tokenId: refreshTokenData.tokenId,
      userId: user.id,
      token: refreshTokenData.token,
      createdAt: new Date().toISOString(),
      expiresAt: refreshTokenData.expiresAt,
    })
    .write();

  console.log("✅ Login successful");
  console.log(`   Access Token expires in: ${accessTokenData.expiresIn}s`);
  console.log(`   Refresh Token expires in: ${refreshTokenData.expiresIn}s`);

  res.json({
    accessToken: accessTokenData.token,
    refreshToken: refreshTokenData.token,
  });
});

/**
 * POST /api/auth/refresh
 * Refresh access token using refresh token
 */
server.post("/api/v1/auth/refreshToken", (req, res) => {
  console.log("Token refresh attempt");

  const { refreshToken } = req.body;

  if (!refreshToken) {
    return res.status(400).json({
      success: false,
      error: "Refresh token is required",
    });
  }

  const verification = verifyRefreshToken(refreshToken);

  if (!verification.valid) {
    console.log("Invalid refresh token:", verification.error);

    return res.status(401).json({
      success: false,
      error: verification.error,
      expired: verification.expired,
    });
  }

  const storedToken = db
    .get("refreshTokens")
    .find({ tokenId: verification.decoded.tokenId })
    .value();

  if (!storedToken) {
    console.log("Refresh token not found in database (may have been revoked)");
    return res.status(401).json({
      success: false,
      error: "Refresh token has been revoked",
    });
  }

  const user = db
    .get("users")
    .find({ id: verification.decoded.userId })
    .value();

  if (!user) {
    console.log("❌ User not found");
    return res.status(401).json({
      success: false,
      error: "User not found",
    });
  }

  const accessTokenData = generateAccessToken(user);

  console.log("Token refreshed successfully");
  console.log(`   New Access Token expires in: ${accessTokenData.expiresIn}s`);

  res.json({
    success: true,
    accessToken: accessTokenData.token,
    accessTokenExpiresAt: accessTokenData.expiresAt,
  });
});

/**
 * POST /api/auth/logout
 * Logout and invalidate refresh token
 */
server.post("/api/v1/auth/logout", requireAuth, (req, res) => {
  console.log("Logout attempt");
  const { id: userId } = req.user;

  db.get("refreshTokens").remove({ userId }).write();

  console.log("✅ Refresh token revoked");

  res.json({
    success: true,
  });
});

/**
 * GET /api/auth/me
 * Get current user info (requires valid access token)
 */
server.get("/api/v1/auth/me", requireAuth, (req, res) => {
  console.log("👤 Get current user");
  const { userId, email } = req.user;

  res.json({
    id: userId,
    email,
  });
});

// ======================
// PROTECTED ROUTES MIDDLEWARE
// ======================

/**
 * Middleware for protected routes
 */
function requireAuth(req, res, next) {
  const token = extractToken(req.headers.authorization);

  if (!token) {
    console.log("\x1b[41m [requireAuth middleware]: No token provided \x1b[0m");
    return res.status(401).json({
      success: false,
      error: "Authentication required",
    });
  }

  const verification = verifyAccessToken(token);

  if (!verification.valid) {
    console.log(`\x1b[33m Invalid token: ${verification.error} \x1b[0m`);
    return res.status(401).json({
      success: false,
      error: verification.error,
      expired: verification.expired,
    });
  }

  req.user = verification.decoded;
  console.log(`\x1b[42m Authenticated as: ${req.user.email} \x1b[0m`);

  next();
}

/**
 * !GET /api/alerts (protected) - polling route
 */
server.get("/api/v1/alerts", requireAuth, async (req, res) => {
  console.log(
    "\x1b[34m Fetching alerts \x1b[0m",
    req.query.since,
    typeof req.query.since
  );

  console.log("delay for loader testing");
  await new Promise((res, rej) => setTimeout(() => res(), 3000));

  const since =
    req.query.since && req.query.since !== "null"
      ? new Date(req.query.since)
      : null;

  const allAlerts = db.get("alerts").value();

  let alerts = allAlerts;

  if (since) {
    alerts = allAlerts.filter((a) => {
      return new Date(a.timestamp) > since;
    });
  }

  console.log({ filtered: alerts });

  alerts.sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );
  const lastSync = new Date().toISOString();

  res.json({
    success: true,
    alerts,
    lastSync,
  });
});

server.patch("/api/v1/alerts/:id/confirm", requireAuth, (req, res) => {
  console.log(`Confirming alert: ${req.params.id}`);

  const { id } = req.params;

  let alert = db.get("alerts").find({ id }).value();

  if (alert.confirmed) {
    console.log("Alert already confirmed");
    return res.status(400).json({
      success: false,
      error: "Alert already confirmed",
    });
  }

  const updatedAlert = {
    ...alert,
    confirmed: true,
    confirmedAt: new Date().toISOString(),
  };

  db.get("alerts").find({ id }).assign(updatedAlert).write();

  console.log(`Alert confirmed successfully (type: ${alertType})`);

  res.json({
    success: true,
    alert: updatedAlert,
  });
});

// Use default middlewares
server.use(middlewares);

// Health check(for debugging purposes)
server.get("/health", (req, res) => {
  res.json({
    status: "ok",
    timestamp: new Date().toISOString(),
  });
});

const httpsOptions = {
  key: fs.readFileSync(path.join(__dirname, "server.key")),
  cert: fs.readFileSync(path.join(__dirname, "server.cert")),
};

const HTTPS_PORT = 3443;
https.createServer(httpsOptions, server).listen(HTTPS_PORT, "0.0.0.0");

// Optional: HTTP server
const HTTP_PORT = 3000;
http.createServer(server).listen(HTTP_PORT, "0.0.0.0", () => {
  console.log(`🔓 HTTP Server also running on http://localhost:${HTTP_PORT}\n`);
});
