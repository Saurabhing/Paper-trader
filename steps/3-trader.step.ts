// steps/3-trader.step.ts
import * as fs from 'fs';
import * as path from 'path';

export const config = {
  name: "Trader Logic",
  type: "event",
  subscribes: ["analysis.completed"],
  emits: [], 
};

// 1. Setup the Database File
const WALLET_FILE = path.join(process.cwd(), 'wallet.json');

// Helper: Get Wallet safely
const getWallet = () => {
  try {
    if (!fs.existsSync(WALLET_FILE)) {
      const initial = { cash: 10000, portfolio: {} };
      fs.writeFileSync(WALLET_FILE, JSON.stringify(initial));
      return initial;
    }
    return JSON.parse(fs.readFileSync(WALLET_FILE, 'utf-8'));
  } catch (e) {
    return { cash: 10000, portfolio: {} };
  }
};

// Helper: Save Wallet safely
const saveWallet = (wallet: any) => {
  fs.writeFileSync(WALLET_FILE, JSON.stringify(wallet, null, 2));
};

export const handler = async (event: any, { logger }: any) => {
  // 2. RANDOM TRAFFIC CONTROL 🚦
  // Waits 0-2 seconds so bots take turns (prevents overwriting)
  await new Promise(resolve => setTimeout(resolve, Math.random() * 2000));

  const data = event.data || event;
  const { ticker, price, sentiment } = data;

  // 3. READ GLOBAL FILE
  let wallet = getWallet();
  let stateChanged = false;

  // 4. TRADING STRATEGY (Aggressive)
  const BUY_THRESHOLD = 0.01;
  const SELL_THRESHOLD = -0.01;

  if (sentiment > BUY_THRESHOLD && wallet.cash >= price) {
    // --- BUY ---
    wallet.cash -= price;
    wallet.portfolio[ticker] = (wallet.portfolio[ticker] || 0) + 1;
    logger.info(`🟢 BUY ${ticker} @ $${price} | Cash Left: $${wallet.cash.toFixed(0)}`);
    stateChanged = true;

  } else if (sentiment < SELL_THRESHOLD && (wallet.portfolio[ticker] || 0) > 0) {
    // --- SELL ---
    wallet.cash += price;
    wallet.portfolio[ticker] -= 1;
    if (wallet.portfolio[ticker] === 0) delete wallet.portfolio[ticker];
    logger.info(`🔴 SELL ${ticker} @ $${price} | Cash Left: $${wallet.cash.toFixed(0)}`);
    stateChanged = true;
  }

  // 5. SAVE TO FILE (Only if we traded)
  if (stateChanged) {
    saveWallet(wallet);
  }
};