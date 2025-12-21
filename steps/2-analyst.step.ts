// steps/2-analyst.step.ts
import { exec } from "child_process";
import path from "path";
import util from "util";

const execPromise = util.promisify(exec);

export const config = {
  name: "AI Analyst",
  type: "event",
  subscribes: ["market.tick"],
  emits: ["analysis.completed"],
};

export const handler = async (event: any, { emit, logger }: any) => {
  // CRITICAL FIX: Handle if 'event' IS the data, or if it HAS data
  const ticker = event.ticker || (event.data && event.data.ticker) || "AAPL";

  // Windows-safe paths
  const pythonPath = path.join(process.cwd(), "venv", "Scripts", "python.exe");
  const scriptPath = path.join(process.cwd(), "scripts", "brain.py");

  try {
    const { stdout } = await execPromise(`"${pythonPath}" "${scriptPath}" ${ticker}`);
    const analysis = JSON.parse(stdout.trim());
    
    if (analysis.status === "error") throw new Error(analysis.message);

    logger.info(`📊 Analyzed ${ticker}: Sentiment ${analysis.sentiment}`);
    
    await emit({ topic: "analysis.completed", data: analysis });
    
  } catch (err) {
    logger.error("Python Script Failed", err);
  }
};