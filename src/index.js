import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { getAccessToken } from './auth.js';
import { locationRouter } from './routes/location.js';
import { searchRouter } from './routes/search.js';
import { roomsRouter } from './routes/rooms.js';
import { priceCheckRouter } from './routes/priceCheck.js';
import { guestRulesRouter } from './routes/guestRules.js';
import { bookRouter } from './routes/book.js';
import { bookingsRouter } from './routes/bookings.js';
import { bookingDetailsRouter } from './routes/bookingDetails.js';

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

// Ensure token is available (optional health/ready check)
app.get('/api/health', async (_req, res) => {
  try {
    await getAccessToken();
    res.json({ ok: true, message: 'Token available' });
  } catch (e) {
    res.status(503).json({ ok: false, error: e.message });
  }
});

app.use('/api/locations', locationRouter);
app.use('/api', searchRouter);
app.use('/api', roomsRouter);
app.use('/api', priceCheckRouter);
app.use('/api', guestRulesRouter);
app.use('/api', bookRouter);
app.use('/api', bookingsRouter);
app.use('/api', bookingDetailsRouter);

app.listen(PORT, () => {
  console.log(`Backend running at http://localhost:${PORT}`);
});
