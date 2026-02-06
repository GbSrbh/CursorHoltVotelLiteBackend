import { Router } from 'express';
import axios from 'axios';
import { getAccessToken } from '../auth.js';

// Postman: Get Rooms & Rates = POST {{hotels_domain}}/api/v2/hotels/itineraries
const hotelsDomain = process.env.HOTEL_VOLT_BASE_URL
export const roomsRouter = Router();

roomsRouter.post('/roomsandrates', async (req, res) => {
  const url = `${hotelsDomain}/api/v1/roomsandrates`;
  try {
    const token = await getAccessToken();
    const { traceId, hotelId } = req.body;
    console.log('[API] Rooms & rates -> POST', url, 'traceId:', traceId, 'hotelId:', hotelId);
    const { data } = await axios.post(
      url,
      { traceId, hotelId },
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'Authorization-Type': 'external-service',
          'Content-Type': 'application/json',
          source: 'website',
        },
        timeout: 20000,
      }
    );
    console.log('[API] Rooms & rates <- 200');
    res.json(data);
  } catch (err) {
    const status = err.response?.status ?? 500;
    const body = err.response?.data ?? { error: err.message };
    console.log('[API] Rooms & rates <- ERROR', status, err.response?.data?.message ?? err.message);
    res.status(status).json(body);
  }
});
