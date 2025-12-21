// steps/4-dashboard.step.ts
import * as fs from 'fs';
import * as path from 'path';

export const config = {
  name: "Dashboard API",
  type: "api",
  method: "GET",
  path: "/api/wallet",
  emits: [],
};

export const handler = async () => {
  const WALLET_FILE = path.join(process.cwd(), 'wallet.json');
  let wallet = { cash: 10000, stocks: 0, portfolio: {} };

  try {
    // Read the "Real" database file
    if (fs.existsSync(WALLET_FILE)) {
      const fileData = fs.readFileSync(WALLET_FILE, 'utf-8');
      wallet = JSON.parse(fileData);
    }
  } catch (e) {
    console.error("Error reading wallet file", e);
  }

  return { 
    status: 200, 
    body: wallet 
  };
};