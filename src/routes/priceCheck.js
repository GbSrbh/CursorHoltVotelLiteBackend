import { Router } from 'express';
import axios from 'axios';
import { getAccessToken } from '../auth.js';

const base = process.env.HOTEL_VOLT_BASE_URL;
export const priceCheckRouter = Router();

priceCheckRouter.post('/price-check', async (req, res) => {
  const url = `${base}/api/v1/price-check`;
  try {
    const token = await getAccessToken();
    const body = req.body;
    console.log('[API] Price check -> POST', url, 'traceId:', body?.traceId, 'optionId:', body?.optionId, 'hotelId:', body?.hotelId);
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
        timeout: 15000,
      }
    );
    console.log('[API] Price check <- 200', data?.finalRate != null ? `finalRate: ${data.finalRate}` : '');
    res.json(data);
  } catch (err) {
    const status = err.response?.status ?? 500;
    const body = err.response?.data ?? { error: err.message };
    console.log('[API] Price check <- ERROR', status, err.response?.data?.message ?? err.message);
    res.status(status).json(body);
  }
});
