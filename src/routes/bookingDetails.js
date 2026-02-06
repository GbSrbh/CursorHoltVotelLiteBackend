import { Router } from 'express';
import axios from 'axios';
import { getAccessToken } from '../auth.js';

const base = process.env.HOTEL_VOLT_BASE_URL;
export const bookingDetailsRouter = Router();

// GET booking details: Volt API GET /api/v1/hotels/itineraries/bookings/{booking-code}-1
bookingDetailsRouter.get('/booking-details/:bookingCode', async (req, res) => {
  const { bookingCode } = req.params;
  if (!bookingCode) {
    return res.status(400).json({ error: 'bookingCode is required' });
  }
  const url = `${base}/api/v1/hotels/itineraries/bookings/${encodeURIComponent(bookingCode)}-1`;
  try {
    const token = await getAccessToken();
    console.log('[API] Get booking details -> GET', url);
    const { data } = await axios.get(url, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Authorization-Type': 'external-service',
        source: 'website',
      },
      timeout: 15000,
    });
    console.log('[API] Get booking details <- 200');
    res.json(data);
  } catch (err) {
    const status = err.response?.status ?? 500;
    const body = err.response?.data ?? { error: err.message };
    console.log('[API] Get booking details <- ERROR', status, err.response?.data?.message ?? err.message);
    res.status(status).json(body);
  }
});
