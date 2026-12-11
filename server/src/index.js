import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { initDb, pool } from './db.js';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT || 4000);

app.use(cors());
app.use(express.json({ limit: '15mb' }));

function mapOfferRow(row) {
  return {
    id: row.id,
    title: row.title,
    subtitle: row.subtitle,
    image: row.image,
    description: row.description,
    reward: row.reward,
    coins: row.coins,
    duration: row.duration,
    category: row.category,
    rating: row.rating,
    isTop: row.is_top,
  };
}

async function getOrCreateWallet(client, deviceId) {
  const existing = await client.query(
    'SELECT device_id, coins, gems, streak_day, last_streak_at FROM game_wallets WHERE device_id = $1',
    [deviceId]
  );

  if (existing.rows.length > 0) {
    return existing.rows[0];
  }

  const inserted = await client.query(
    `
    INSERT INTO game_wallets (device_id, coins, gems, streak_day)
    VALUES ($1, 100, 5, 1)
    RETURNING device_id, coins, gems, streak_day, last_streak_at
    `,
    [deviceId]
  );
  return inserted.rows[0];
}

app.get('/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ ok: true, database: 'connected' });
  } catch (error) {
    console.error('Health check failed:', error);
    res.status(500).json({ ok: false, error: 'Database connection failed' });
  }
});

app.get('/api/offers', async (_req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM game_offers ORDER BY id ASC'
    );
    res.json({ offers: result.rows.map(mapOfferRow) });
  } catch (error) {
    console.error('Failed to fetch offers:', error);
    res.status(500).json({ error: 'Failed to fetch offers' });
  }
});

app.get('/api/wallet/:deviceId', async (req, res) => {
  try {
    const { deviceId } = req.params;
    const wallet = await getOrCreateWallet(pool, deviceId);

    res.json({
      wallet: {
        deviceId: wallet.device_id,
        coins: wallet.coins,
        gems: wallet.gems,
        streakDay: wallet.streak_day,
        streakClaimedToday: false,
      },
    });
  } catch (error) {
    console.error('Failed to load wallet:', error);
    res.status(500).json({ error: 'Failed to load wallet' });
  }
});

app.get('/api/claims/:deviceId', async (req, res) => {
  try {
    const { deviceId } = req.params;
    const result = await pool.query(
      `
      SELECT c.id, c.offer_id, c.device_id, c.payout_method, c.mobile_number, c.email,
             c.latitude, c.longitude, c.device_info, c.coins_awarded, c.status, c.created_at,
             o.title AS offer_title
      FROM game_offer_claims c
      JOIN game_offers o ON o.id = c.offer_id
      WHERE c.device_id = $1
      ORDER BY c.created_at DESC
      `,
      [deviceId]
    );
    res.json({ claims: result.rows });
  } catch (error) {
    console.error('Failed to fetch claims:', error);
    res.status(500).json({ error: 'Failed to fetch claims' });
  }
});

app.post('/api/claims', async (req, res) => {
  const {
    offerId,
    deviceId,
    payoutMethod,
    mobileNumber,
    email,
    latitude,
    longitude,
    photoBase64,
    deviceInfo,
  } = req.body ?? {};

  const normalizedPayout =
    payoutMethod === 'GPay' || payoutMethod === 'Paytm' ? payoutMethod : null;
  const cleanedMobile =
    typeof mobileNumber === 'string' ? mobileNumber.replace(/\D/g, '') : '';
  const cleanedEmail = typeof email === 'string' ? email.trim() : '';

  if (
    typeof offerId !== 'string' ||
    typeof deviceId !== 'string' ||
    !normalizedPayout ||
    cleanedMobile.length !== 10 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanedEmail) ||
    typeof latitude !== 'number' ||
    typeof longitude !== 'number' ||
    typeof photoBase64 !== 'string' ||
    photoBase64.length < 100
  ) {
    res.status(400).json({
      error:
        'કૃપા કરીને માન્ય Paytm/GPay માધ્યમ, ૧૦ અંકનો મોબાઇલ નંબર, ઈમેલ, લોકેશન અને ફોટો આપો.',
    });
    return;
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const offerRes = await client.query(
      'SELECT id, coins FROM game_offers WHERE id = $1',
      [offerId]
    );
    if (offerRes.rows.length === 0) {
      await client.query('ROLLBACK');
      res.status(404).json({ error: 'ઑફર મળી નથી.' });
      return;
    }

    const offerCoins = offerRes.rows[0].coins;
    await getOrCreateWallet(client, deviceId);

    const serverMeta = {
      ipAddress:
        (typeof req.headers['x-forwarded-for'] === 'string'
          ? req.headers['x-forwarded-for'].split(',')[0].trim()
          : req.socket.remoteAddress) || null,
      userAgent: req.headers['user-agent'] || null,
    };
    const mergedDeviceInfo =
      deviceInfo && typeof deviceInfo === 'object' && !Array.isArray(deviceInfo)
        ? { ...deviceInfo, ...serverMeta }
        : serverMeta;

    const claimRes = await client.query(
      `
      INSERT INTO game_offer_claims (
        offer_id, device_id, payout_method, mobile_number, email,
        latitude, longitude, photo_base64, device_info, coins_awarded, status
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9::jsonb, $10, 'verified')
      RETURNING id, offer_id, device_id, payout_method, mobile_number, email,
                latitude, longitude, device_info, coins_awarded, status, created_at
      `,
      [
        offerId,
        deviceId,
        normalizedPayout,
        cleanedMobile,
        cleanedEmail,
        latitude,
        longitude,
        photoBase64,
        JSON.stringify(mergedDeviceInfo),
        offerCoins,
      ]
    );

    const walletRes = await client.query(
      `
      UPDATE game_wallets
      SET coins = coins + $2,
          gems = gems + 1,
          updated_at = NOW()
      WHERE device_id = $1
      RETURNING device_id, coins, gems, streak_day, last_streak_at
      `,
      [deviceId, offerCoins]
    );

    await client.query('COMMIT');

    const walletRow = walletRes.rows[0];
    res.status(201).json({
      claim: claimRes.rows[0],
      wallet: {
        deviceId: walletRow.device_id,
        coins: walletRow.coins,
        gems: walletRow.gems,
        streakDay: walletRow.streak_day,
      },
    });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Failed to save claim:', error);
    res.status(500).json({ error: 'ક્લેઇમ સબમિટ કરવામાં સમસ્યા આવી. કૃપા કરીને ફરી પ્રયાસ કરો.' });
  } finally {
    client.release();
  }
});

initDb()
  .then(() => {
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`GameOffers API running on http://0.0.0.0:${PORT}`);
    });
  })
  .catch((error) => {
    console.error('Failed to initialize PostgreSQL database:', error);
    process.exit(1);
  });
