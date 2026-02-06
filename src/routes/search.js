import { Router } from 'express';
import axios from 'axios';
import { getAccessToken } from '../auth.js';

// Postman: Search Hotels = POST {{hms_domain}}/hms/external/api/v1/hotels/search
const hmsDomain = process.env.HOTEL_VOLT_BASE_URL
export const searchRouter = Router();

searchRouter.post('/search', async (req, res) => {
  const url = `${hmsDomain}/api/v1/search`;
  try {
    const token = await getAccessToken();
    const body = req.body;
    console.log('[API] Search hotels -> POST', url, 'body keys:', Object.keys(body || {}));
    const { data } = await axios.post(
      url,
      body,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'Authorization-Type': 'external-service',
          'Content-Type': 'application/json',
          source: 'website',
        },
        timeout: 30000,
      }
    );
    const count = Array.isArray(data?.results?.[0]?.data) ? data.results[0].data.length : data?.data?.length ?? '?';
    console.log('[API] Search hotels <- 200, results:', count);
    res.json(data);
  } catch (err) {
    const status = err.response?.status ?? 500;
    const body = err.response?.data ?? { error: err.message };
    console.log('[API] Search hotels <- ERROR', status, err.response?.data?.message ?? err.message);
    res.status(status).json(body);
  }
});
