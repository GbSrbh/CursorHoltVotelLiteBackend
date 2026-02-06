import { Router } from 'express';
import axios from 'axios';
import { getAccessToken } from '../auth.js';

const base = process.env.HOTEL_VOLT_BASE_URL;
export const bookRouter = Router();

bookRouter.post('/book', async (req, res) => {
  const url = `${base}/api/v1/book`;
  try {
    const token = await getAccessToken();
    const body = req.body;
    console.log('[API] Book -> POST', url, 'traceId:', body?.traceId, 'optionId:', body?.optionId, 'hotelId:', body?.hotelId);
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
    console.log('[API] Book <- 200', data?.bookingId ?? data?.id ?? '');
    res.json(data);
  } catch (err) {
    const status = err.response?.status ?? 500;
    const body = err.response?.data ?? { error: err.message };
    console.log('[API] Book <- ERROR', status, err.response?.data?.message ?? err.message);
    res.status(status).json(body);
  }
});
