import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Pool } = pg;

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL is missing in server/.env');
}

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false,
  },
});

const INITIAL_OFFERS = [
  {
    id: 'offer-1',
    title: 'સાયબર ક્વીન એરેના',
    subtitle: 'ફર્સ્ટ ક્લેઇમ પર ₹૧૦૦ બોનસ મેળવો',
    image: 'https://th.wallhaven.cc/lg/m9/m9j35y.jpg',
    description:
      'સાયબર ક્વીન એરેના ઑફર અનલૉક કરવા માટે પહેલા તમારી Paytm અથવા GPay પેઆઉટ વિગતો અને ચકાસણી પૂર્ણ કરો, ત્યારબાદ ગેમ રમીને ₹૧૦૦ બોનસ ક્લેઇમ કરો.',
    reward: '₹૧૦૦',
    coins: 100,
    duration: '૪ મિનિટ',
    category: 'એક્શન',
    rating: '4.9',
    is_top: true,
  },
  {
    id: 'offer-2',
    title: 'સ્ટારલાઇટ વાલ્કીરી',
    subtitle: 'ફર્સ્ટ ક્લેઇમ પર ₹૨૫૦ બોનસ મેળવો',
    image: 'https://th.wallhaven.cc/lg/8o/8o3m71.jpg',
    description:
      'સ્ટારલાઇટ વાલ્કીરી માટે તમારી પેઆઉટ વિગતો અને સેલ્ફી ચકાસણી સબમિટ કરીને ₹૨૫૦ બોનસ રિવોર્ડ ક્લેઇમ કરો અને તરત જ ગેમ શરૂ કરો.',
    reward: '₹૨૫૦',
    coins: 250,
    duration: '૩ મિનિટ',
    category: 'આરપીજી',
    rating: '4.8',
    is_top: true,
  },
  {
    id: 'offer-3',
    title: 'સ્પિરિટ ફોક્સ લેજેન્ડ્સ',
    subtitle: 'ફર્સ્ટ ક્લેઇમ પર ₹૫૦ બોનસ મેળવો',
    image: 'https://th.wallhaven.cc/lg/k7/k76wmm.jpg',
    description:
      'સ્પિરિટ ફોક્સ લેજેન્ડ્સની ખાસ ઑફર માટે તમારી Paytm/GPay વિગતો અને ચકાસણી પૂર્ણ કરો અને ₹૫૦ ફર્સ્ટ બોનસ મેળવો.',
    reward: '₹૫૦',
    coins: 50,
    duration: '૨ મિનિટ',
    category: 'ફેન્ટસી',
    rating: '4.9',
    is_top: true,
  },
  {
    id: 'offer-4',
    title: 'નિયોન નાઇટ ડ્રિફ્ટ',
    subtitle: 'ફર્સ્ટ ક્લેઇમ પર ₹૨૫ બોનસ મેળવો',
    image: 'https://th.wallhaven.cc/lg/jx/jx1ex5.jpg',
    description:
      'નિયોન નાઇટ ડ્રિફ્ટ ઑફરમાં તમારી પેઆઉટ વિગતો અને ચકાસણી સબમિટ કરીને ₹૨૫ સ્ટાર્ટર બોનસ ક્લેઇમ કરો.',
    reward: '₹૨૫',
    coins: 25,
    duration: '૧ મિનિટ',
    category: 'રેસિંગ',
    rating: '4.7',
    is_top: false,
  },
];

export async function initDb() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS game_offers (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      subtitle TEXT NOT NULL,
      image TEXT NOT NULL,
      description TEXT NOT NULL,
      reward TEXT NOT NULL,
      coins INTEGER NOT NULL,
      duration TEXT NOT NULL,
      category TEXT NOT NULL,
      rating TEXT NOT NULL,
      is_top BOOLEAN NOT NULL DEFAULT false,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS game_wallets (
      device_id TEXT PRIMARY KEY,
      coins INTEGER NOT NULL DEFAULT 100,
      gems INTEGER NOT NULL DEFAULT 5,
      streak_day INTEGER NOT NULL DEFAULT 1,
      last_streak_at TIMESTAMPTZ,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS game_offer_claims (
      id SERIAL PRIMARY KEY,
      offer_id TEXT NOT NULL REFERENCES game_offers(id) ON DELETE CASCADE,
      device_id TEXT NOT NULL,
      payout_method TEXT NOT NULL DEFAULT 'Paytm',
      mobile_number TEXT NOT NULL DEFAULT '',
      email TEXT NOT NULL DEFAULT '',
      latitude DOUBLE PRECISION NOT NULL,
      longitude DOUBLE PRECISION NOT NULL,
      photo_base64 TEXT NOT NULL,
      device_info JSONB NOT NULL DEFAULT '{}'::jsonb,
      coins_awarded INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'submitted',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  await pool.query(`
    ALTER TABLE game_offer_claims
    ADD COLUMN IF NOT EXISTS payout_method TEXT NOT NULL DEFAULT 'Paytm',
    ADD COLUMN IF NOT EXISTS mobile_number TEXT NOT NULL DEFAULT '',
    ADD COLUMN IF NOT EXISTS email TEXT NOT NULL DEFAULT '',
    ADD COLUMN IF NOT EXISTS device_info JSONB NOT NULL DEFAULT '{}'::jsonb;
  `);

  for (const offer of INITIAL_OFFERS) {
    await pool.query(
      `
      INSERT INTO game_offers (
        id, title, subtitle, image, description, reward, coins, duration, category, rating, is_top
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
      ON CONFLICT (id) DO UPDATE SET
        title = EXCLUDED.title,
        subtitle = EXCLUDED.subtitle,
        image = EXCLUDED.image,
        description = EXCLUDED.description,
        reward = EXCLUDED.reward,
        coins = EXCLUDED.coins,
        duration = EXCLUDED.duration,
        category = EXCLUDED.category,
        rating = EXCLUDED.rating,
        is_top = EXCLUDED.is_top
      `,
      [
        offer.id,
        offer.title,
        offer.subtitle,
        offer.image,
        offer.description,
        offer.reward,
        offer.coins,
        offer.duration,
        offer.category,
        offer.rating,
        offer.is_top,
      ]
    );
  }
}
