import { Router } from 'express';
import axios from 'axios';
import { getAccessToken } from '../auth.js';

const base = process.env.VOLT_API_BASE_URL;
export const bookingsRouter = Router();

bookingsRouter.post('/getbookings', async (req, res) => {
  const url = `${base}/api/v1/getbookings`;
  try {
    const token = await getAccessToken();
    const body = req.body ?? { page: 1, pageSize: 10 };
    console.log('[API] Get bookings -> POST', url, 'page:', body?.page, 'pageSize:', body?.pageSize);
    const { data } = await axios.post(
      url,
      body,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
          source: 'website',
        },
        timeout: 15000,
      }
    );
    console.log('[API] Get bookings <- 200');
    res.json(data);
  } catch (err) {
    const status = err.response?.status ?? 500;
    const body = err.response?.data ?? { error: err.message };
    console.log('[API] Get bookings <- ERROR', status, err.response?.data?.message ?? err.message);
    res.status(status).json(body);
  }
});
