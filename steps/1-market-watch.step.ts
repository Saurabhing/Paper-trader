// steps/1-market-watch.step.ts
import { StepConfig } from "motia";

export const config: StepConfig = {
  name: "Market Watch",
  type: "cron",
  cron: "*/5 * * * *", // Runs every 5 mins
  emits: ["market.tick"],
};

// TOP 20 Market Movers 
const TICKERS = [
  "AAPL", "MSFT", "GOOGL", "AMZN", "NVDA", "TSLA", "META", "BRK-B", "UNH", "JNJ",
  "JPM", "XOM", "V", "PG", "MA", "HD", "CVX", "ABBV", "PEP", "KO"
];

export const handler = async ({ emit, logger }: any) => {
  logger.info(`⏰ Market Watch: Scanning ${TICKERS.length} companies...`);

  for (const ticker of TICKERS) {
    await emit({
      topic: "market.tick",
      data: { ticker },
    });
    
    // 200ms delay to prevent CPU freezing
    await new Promise(r => setTimeout(r, 200)); 
  }
};