// steps/5-ui.step.ts
export const config = {
  name: "Trader UI",
  type: "api",
  method: "GET",
  path: "/dashboard",
  emits: [],
};

export const handler = async () => {
  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Motia Quant Fund</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <style>
        body { background-color: #020617; color: #e2e8f0; font-family: 'Courier New', monospace; }
        .neon-green { text-shadow: 0 0 10px #22c55e; }
        .card { background-color: #0f172a; border: 1px solid #1e293b; }
        /* Smooth fade for numbers */
        .fade-change { transition: color 0.5s ease; }
    </style>
</head>
<body class="p-6 flex flex-col items-center min-h-screen">

    <div class="w-full max-w-6xl flex justify-between items-center mb-6 border-b border-gray-800 pb-4">
        <h1 class="text-2xl font-bold text-green-500 neon-green tracking-tighter">
            MOTIA <span class="text-white">// QUANT TRADER</span>
        </h1>
        <div class="flex items-center gap-3">
            <span class="text-xs text-gray-500">SYSTEM STATUS:</span>
            <span class="text-xs bg-green-900 text-green-300 px-2 py-1 rounded animate-pulse">LIVE TRADING</span>
        </div>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-12 gap-6 w-full max-w-6xl">
        
        <div class="md:col-span-4 flex flex-col gap-6">
            <div class="card p-6 rounded-xl shadow-2xl">
                <h2 class="text-gray-500 text-[10px] font-bold uppercase tracking-widest mb-1">Available Liquidity</h2>
                <div class="text-5xl font-bold text-white tracking-tight" id="cash-display">$...</div>
                <div class="text-xs text-green-500 mt-2 flex items-center gap-1">
                    <span>●</span> <span id="cash-change-indicator">Ready to deploy</span>
                </div>
            </div>

            <div class="card p-4 rounded-xl shadow-xl flex-grow flex flex-col h-64">
                <h2 class="text-gray-500 text-[10px] font-bold uppercase tracking-widest mb-2 border-b border-gray-800 pb-2">Execution Log</h2>
                <div id="trade-log" class="overflow-y-auto space-y-2 text-xs font-mono flex-col-reverse flex">
                    <div class="text-gray-600 italic">Waiting for market tick...</div>
                </div>
            </div>
        </div>

        <div class="md:col-span-8 card p-6 rounded-xl shadow-2xl min-h-[400px]">
             <div class="flex justify-between items-center mb-4 border-b border-gray-800 pb-2">
                 <h2 class="text-gray-500 text-[10px] font-bold uppercase tracking-widest">Active Portfolio Positions</h2>
                 <span class="text-xs text-gray-600" id="total-assets">0 Assets</span>
             </div>
             
             <div class="grid grid-cols-4 text-[10px] text-gray-500 mb-2 px-2">
                <span class="col-span-1">TICKER</span>
                <span class="col-span-2">ALLOCATION</span>
                <span class="col-span-1 text-right">QUANTITY</span>
             </div>

             <div id="portfolio-list" class="space-y-1 overflow-y-auto h-[350px]">
                </div>
        </div>

    </div>

    <script>
        let lastCash = 0;

        async function refreshDashboard() {
            try {
                const res = await fetch('/api/wallet');
                const data = await res.json();
                
                // 1. UPDATE CASH
                const cashEl = document.getElementById('cash-display');
                const cashStr = '$' + data.cash.toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2});
                
                // Visual Flash Effect if cash changed
                if (data.cash !== lastCash && lastCash !== 0) {
                    const diff = data.cash - lastCash;
                    const color = diff < 0 ? 'text-red-400' : 'text-green-400';
                    const label = diff < 0 ? 'BUY ORDER EXECUTED' : 'SELL ORDER EXECUTED';
                    
                    // Add to Log
                    const logEl = document.getElementById('trade-log');
                    const time = new Date().toLocaleTimeString().split(' ')[0];
                    const msg = diff < 0 ? \`BUY \${Math.abs(diff).toFixed(0)}\` : \`SELL \${Math.abs(diff).toFixed(0)}\`;
                    
                    logEl.insertAdjacentHTML('afterbegin', 
                        \`<div class="flex justify-between \${color}"><span>> \${msg}</span> <span class="opacity-50">\${time}</span></div>\`
                    );
                }
                
                cashEl.innerText = cashStr;
                lastCash = data.cash;

                // 2. UPDATE PORTFOLIO
                const listEl = document.getElementById('portfolio-list');
                const portfolio = data.portfolio || {};
                const keys = Object.keys(portfolio);
                
                document.getElementById('total-assets').innerText = keys.length + ' ACTIVE POSITIONS';

                if (keys.length === 0) {
                    listEl.innerHTML = '<div class="text-center text-gray-700 mt-10">No positions held.</div>';
                } else {
                    listEl.innerHTML = keys.map(sym => \`
                        <div class="grid grid-cols-4 items-center bg-slate-900/50 p-2 rounded hover:bg-slate-800 transition border-l-2 border-green-500">
                            <span class="col-span-1 font-bold text-white">\${sym}</span>
                            <div class="col-span-2 w-full bg-gray-800 h-1.5 rounded-full overflow-hidden">
                                <div class="bg-blue-500 h-full" style="width: \${Math.min(portfolio[sym]*10, 100)}%"></div>
                            </div>
                            <span class="col-span-1 text-right text-blue-300 font-mono">\${portfolio[sym]}</span>
                        </div>
                    \`).join('');
                }

            } catch (err) {
                console.error("Sync error", err);
            }
        }

        // Fast refresh (every 1 second)
        setInterval(refreshDashboard, 1000);
        refreshDashboard();
    </script>
</body>
</html>
  `;
  return { status: 200, headers: { "Content-Type": "text/html" }, body: html };
};