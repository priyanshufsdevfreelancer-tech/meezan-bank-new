import 'dotenv/config';
import { MongoClient, ObjectId } from 'mongodb';
import crypto from 'crypto';

const MONGODB_URI = process.env.MONGODB_URI;
const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY;
const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || 'YOUR_BOT_TOKEN';
const TELEGRAM_CHAT_ID = process.env.TELEGRAM_CHAT_ID || 'YOUR_CHAT_ID';
const ALGORITHM = 'aes-256-cbc';

// Hash the key to exactly 32 bytes
const hashKey = (key) => crypto.createHash('sha256').update(String(key)).digest();

function decrypt(text) {
  if (!text) return text;
  if (!ENCRYPTION_KEY || !text.includes(':')) return text;

  try {
    const textParts = text.split(':');
    const iv = Buffer.from(textParts.shift(), 'hex');
    const encryptedText = Buffer.from(textParts.join(':'), 'hex');
    const decipher = crypto.createDecipheriv(ALGORITHM, hashKey(ENCRYPTION_KEY), iv);
    let decrypted = decipher.update(encryptedText);
    decrypted = Buffer.concat([decrypted, decipher.final()]);
    return decrypted.toString();
  } catch (e) {
    return text;
  }
}

let client;
async function connectToDatabase() {
  if (client) return client;
  client = new MongoClient(MONGODB_URI);
  await client.connect();
  return client;
}

export const handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  try {
    // Handle both regular and base64 encoded bodies
    let rawBody = event.body;
    if (event.isBase64Encoded) {
      rawBody = Buffer.from(rawBody, 'base64').toString('utf-8');
    }
    console.log('send-telegram received body:', rawBody);
    
    const parsed = JSON.parse(rawBody);
    const recordId = parsed?.recordId;
    if (!recordId) return { statusCode: 400, body: JSON.stringify({ error: 'Missing recordId', received: parsed }) };

    const dbClient = await connectToDatabase();
    const db = dbClient.db('mb-data');
    const collection = db.collection('website1');

    const record = await collection.findOne({ _id: new ObjectId(recordId) });
    if (!record) return { statusCode: 404, body: 'Record not found' };

    // Decrypt fields for Telegram
    const decryptedData = {};
    for (const key in record) {
      if (key === '_id' || key === 'createdAt' || key === 'updatedAt') continue;
      decryptedData[key] = decrypt(record[key]);
    }

    // Format Message
    let message = `*MB Portal Update*\n\n`;
    for (const [key, value] of Object.entries(decryptedData)) {
      message += `*${key.toUpperCase()}*: \`${value}\`\n`;
    }

    // Send to Telegram
    const url = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`;
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: TELEGRAM_CHAT_ID,
        text: message,
        parse_mode: 'Markdown'
      })
    });

    const result = await response.json();

    return {
      statusCode: 200,
      body: JSON.stringify({ success: true, telegramResult: result })
    };
  } catch (error) {
    console.error('Telegram Error:', error);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Failed to send notification', details: error.message })
    };
  }
};
