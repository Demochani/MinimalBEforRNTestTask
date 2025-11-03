const jwt = require("jsonwebtoken");

// Mocked secret keys
const ACCESS_TOKEN_SECRET = "mock-access-secret-key-12345";
const REFRESH_TOKEN_SECRET = "mock-refresh-secret-key-67890";

const ACCESS_TOKEN_EXPIRY = "15m"; // 15 minutes
const REFRESH_TOKEN_EXPIRY = "7d"; // 7 days

/**
 * Generate access token
 */
function generateAccessToken(user) {
  const payload = {
    userId: user.id,
    email: user.email,
    type: "access",
  };

  const token = jwt.sign(payload, ACCESS_TOKEN_SECRET, {
    expiresIn: ACCESS_TOKEN_EXPIRY,
  });

  // Calculate expiry timestamp
  const expiresAt = new Date();
  expiresAt.setMinutes(expiresAt.getMinutes() + 15);

  return {
    token,
    expiresAt: expiresAt.toISOString(),
    expiresIn: 900, // 15 minutes in seconds
  };
}

/**
 * Generate refresh token
 */
function generateRefreshToken(user) {
  const payload = {
    userId: user.id,
    email: user.email,
    type: "refresh",
    tokenId: `${user.id}-${Date.now()}-${Math.random()
      .toString(36)
      .substring(2, 9)}`,
  };

  const token = jwt.sign(payload, REFRESH_TOKEN_SECRET, {
    expiresIn: REFRESH_TOKEN_EXPIRY,
  });

  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7);

  return {
    token,
    tokenId: payload.tokenId,
    expiresAt: expiresAt.toISOString(),
    expiresIn: 604_800, // 7 days in seconds
  };
}

/**
 * Verify access token
 */
function verifyAccessToken(token) {
  try {
    const decoded = jwt.verify(token, ACCESS_TOKEN_SECRET);

    if (decoded.type !== "access") {
      throw new Error("Invalid token type");
    }

    return { valid: true, decoded };
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return { valid: false, expired: true, error: "Access token expired" };
    }
    return { valid: false, expired: false, error: error.message };
  }
}

/**
 * Verify refresh token
 */
function verifyRefreshToken(token) {
  try {
    const decoded = jwt.verify(token, REFRESH_TOKEN_SECRET);

    if (decoded.type !== "refresh") {
      throw new Error("Invalid token type");
    }

    return { valid: true, decoded };
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return { valid: false, expired: true, error: "Refresh token expired" };
    }
    return { valid: false, expired: false, error: error.message };
  }
}

/**
 * Extract token from Authorization header
 */
function extractToken(authHeader) {
  if (!authHeader) {
    return null;
  }

  const parts = authHeader.split(" ");
  console.log(parts);

  if (parts.length !== 2 || parts[0] !== "Bearer") {
    return null;
  }

  return parts[1];
}

module.exports = {
  generateAccessToken,
  generateRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
  extractToken,
};
