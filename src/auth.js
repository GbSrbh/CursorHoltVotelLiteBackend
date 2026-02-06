import axios from 'axios';

const authDomain = process.env.AUTH_API_URL;
const merchantId = process.env.MERCHANT_ID;
const userId = process.env.USER_ID;
const apiKey = process.env.API_KEY;

/** Buffer (ms) before expiry to consider token expired and re-login */
const EXPIRY_BUFFER_MS = 60 * 1000; // 1 minute

let accessToken = null;
let refreshToken = null;
/** Expiry time in ms (timestamp). Set from API expiresIn or JWT exp. */
let tokenExpiresAt = null;

function getExpiryFromJwt(token) {
  try {
    const payload = token.split('.')[1];
    if (!payload) return null;
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString());
    if (decoded.exp != null) return decoded.exp * 1000; // exp is seconds
    return null;
  } catch {
    return null;
  }
}

function isTokenExpired() {
  if (!tokenExpiresAt) return true;
  return Date.now() >= tokenExpiresAt - EXPIRY_BUFFER_MS;
}

export async function getAccessToken() {
  if (accessToken && !isTokenExpired()) return accessToken;
  accessToken = null;
  tokenExpiresAt = null;
  await login();
  return accessToken;
}

export async function login() {
  if (!authDomain || !merchantId || !userId || !apiKey) {
    throw new Error('Missing AUTH_API_URL, MERCHANT_ID, USER_ID, or API_KEY');
  }
  const url = `${authDomain}/authentication/internal/service/login`;
  console.log('[API] Auth login -> POST', url);
  try {
    const { data } = await axios.post(
      url,
      {
        merchant_id: merchantId,
        user_id: userId,
        api_key: apiKey,
      },
      {
        headers: { 'Content-Type': 'application/json' },
        timeout: 15000,
      }
    );
    accessToken = data.AccessToken ?? data.access_token;
    refreshToken = data.RefreshToken ?? data.refresh_token ?? null;
    if (!accessToken) {
      console.log('[API] Auth login <- ERROR missing accessToken in response');
      throw new Error('Login response missing accessToken');
    }
    console.log('[API] Auth login <- 200 token received');

    const expiresInSeconds = data.expiresIn ?? data.expires_in;
    if (typeof expiresInSeconds === 'number' && expiresInSeconds > 0) {
      tokenExpiresAt = Date.now() + expiresInSeconds * 1000;
    } else {
      const jwtExp = getExpiryFromJwt(accessToken);
      tokenExpiresAt = jwtExp ?? null;
    }

    return { accessToken, refreshToken };
  } catch (err) {
    console.log('[API] Auth login <- ERROR', err.response?.status ?? 'network', err.response?.data?.message ?? err.message);
    throw err;
  }
}

export function setTokensFromResponse(data) {
  if (data?.accessToken) accessToken = data.accessToken;
  if (data?.refreshToken) refreshToken = data.refreshToken;
  tokenExpiresAt = null; // unknown expiry, next getAccessToken may re-login
}

export function clearTokens() {
  accessToken = null;
  refreshToken = null;
  tokenExpiresAt = null;
}
