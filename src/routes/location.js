import { Router } from 'express';
import axios from 'axios';
import { getAccessToken } from '../auth.js';

// Volt APIs – Locations use hotels_domain (same as Get Rooms & Rates, Book, etc.)
const hotelsDomain = process.env.HOTELS_DOMAIN || process.env.LOCATION_API_BASE_URL;

export const locationRouter = Router();

locationRouter.get('/search', async (req, res) => {
  const url = `${hotelsDomain}/api/v1/locations/search/`;
  try {
    const token = await getAccessToken();
    const searchString = req.query.searchString ?? req.query.query ?? '';
    if (!String(searchString).trim()) {
      return res.status(400).json({ error: 'searchString is required' });
    }
    console.log('[API] Location search -> GET', url, 'searchString:', searchString);
    const { data } = await axios.get(
      url,
      {
        params: { searchString: String(searchString).trim() },
        headers: {
          Authorization: `Bearer ${token}`,
          'Authorization-Type': 'external-service',
          source: 'website',
        },
        timeout: 10000,
      }
    );
    console.log('[API] Location search <- 200');
    res.json(data);
  } catch (err) {
    const status = err.response?.status ?? 500;
    const body = err.response?.data ?? { error: err.message };
    console.log('[API] Location search <- ERROR', status, err.response?.data?.message ?? err.message);
    res.status(status).json(body);
  }
});
