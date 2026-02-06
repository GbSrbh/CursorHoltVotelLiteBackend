import { Router } from 'express';
import axios from 'axios';
import { getAccessToken } from '../auth.js';

const base = process.env.VOLT_API_BASE_URL;
export const guestRulesRouter = Router();

guestRulesRouter.post('/guest-rules', async (req, res) => {
  const url = `${base}/api/v1/guest-rules`;
  try {
    const token = await getAccessToken();
    const body = req.body;
    console.log('[API] Guest rules -> POST', url, 'traceId:', body?.traceId, 'optionId:', body?.optionId);
    const { data } = await axios.post(
      url,
      body,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
          source: 'website',
        },
        timeout: 10000,
      }
    );
    console.log('[API] Guest rules <- 200');
    res.json(data);
  } catch (err) {
    const status = err.response?.status ?? 500;
    const body = err.response?.data ?? { error: err.message };
    console.log('[API] Guest rules <- ERROR', status, err.response?.data?.message ?? err.message);
    res.status(status).json(body);
  }
});
