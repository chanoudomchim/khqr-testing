/**
 * KHQR Unified Testing Tool & Web Portal
 * 
 * This single file runs:
 * 1. An interactive web UI portal (by default) to generate and poll KHQRs.
 * 2. A direct CLI tool to verify transactions from terminal (using arguments).
 */

const express = require('express');
const axios = require('axios');
const { BakongKHQR, IndividualInfo } = require('bakong-khqr');

// =========================================================================
// 1. CONFIGURATION (Preconfigured testing variables)
// =========================================================================
const CONFIG = {
  BAKONG_BANK_ACCOUNT: "chim_chanoudom@aclb",
  BAKONG_MERCHANT_NAME: "KHMERTV.FUN",
  BAKONG_MERCHANT_CITY: "Phnom Penh",
  BAKONG_PROXY_URL: "https://ktvfunapi.serssetec.uk/api/verify",
  PROXY_AUTH_TOKEN: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJkYXRhIjp7ImlkIjoiYWUyOGExYzU4NWY0NDc1MiJ9LCJpYXQiOjE3NzkwNjQ2OTIsImV4cCI6MTc4Njg0MDY5Mn0.PcVSwI6iBX8dHlGvhKLZC9Ie44-fSFaBZ0oZBK86MFI",
  BAKONG_API_TOKEN: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJkYXRhIjp7ImlkIjoiYWUyOGExYzU4NWY0NDc1MiJ9LCJpYXQiOjE3NzkwNjQ2OTIsImV4cCI6MTc4Njg0MDY5Mn0.PcVSwI6iBX8dHlGvhKLZC9Ie44-fSFaBZ0oZBK86MFI"
};

// =========================================================================
// 2. KHQR UTILITIES (Core library wrappers)
// =========================================================================

/**
 * Generates dynamic Individual KHQR code
 */
function generateKHQR(amount = 0.99, currency = 'USD', billNumber = null) {
  try {
    const individualInfo = new IndividualInfo();
    individualInfo.bakongAccountID = CONFIG.BAKONG_BANK_ACCOUNT;
    individualInfo.merchantName = CONFIG.BAKONG_MERCHANT_NAME;
    individualInfo.merchantCity = CONFIG.BAKONG_MERCHANT_CITY;
    
    individualInfo.amount = amount;
    individualInfo.currency = currency.toUpperCase() === 'USD' ? 840 : 116; // 840 = USD, 116 = KHR

    individualInfo.billNumber = billNumber || "TEST" + Date.now().toString().substring(5);
    individualInfo.storeLabel = "TeamTestStore";
    individualInfo.terminalLabel = "TeamTestTerminal";
    
    const expires = Date.now() + 10 * 60 * 1000; // 10 minutes expiry
    individualInfo.expiresAt = expires;
    individualInfo.expirationTimestamp = expires;

    const khqr = new BakongKHQR();
    const result = khqr.generateIndividual(individualInfo);

    if (result && result.status && result.status.code === 0) {
      return {
        success: true,
        qr: result.data.qr,
        md5: result.data.md5,
        billNumber: individualInfo.billNumber,
        amount,
        currency
      };
    } else {
      throw new Error(result?.status?.message || "Generation failed");
    }
  } catch (error) {
    return { success: false, error: error.message };
  }
}

/**
 * Verifies transaction status using the secure gateway proxy
 */
async function verifyTransaction(md5) {
  try {
    const response = await axios.post(
      CONFIG.BAKONG_PROXY_URL,
      {
        md5,
        proxyToken: CONFIG.PROXY_AUTH_TOKEN,
        bakongToken: CONFIG.BAKONG_API_TOKEN
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': 'KHQR-Testing-Portal/1.0.0'
        },
        timeout: 10000
      }
    );
    return { success: true, statusCode: response.status, data: response.data };
  } catch (error) {
    const errorMsg = error.response ? error.response.data : error.message;
    return { success: false, statusCode: error.response ? error.response.status : 500, error: errorMsg };
  }
}

// =========================================================================
// 3. HTML PAGE TEMPLATE (UI Web Portal)
// =========================================================================
const getHtmlPage = () => `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>KHQR Team Testing Portal</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
  <script src="https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js"></script>
  
  <style>
    :root {
      --bg-color: #0b0f19;
      --card-bg: rgba(17, 24, 39, 0.7);
      --border-color: rgba(255, 255, 255, 0.08);
      --text-primary: #f3f4f6;
      --text-secondary: #9ca3af;
      --primary-color: #d97706;
      --primary-glow: rgba(217, 119, 6, 0.35);
      --success-color: #10b981;
      --success-glow: rgba(16, 185, 129, 0.2);
      --danger-color: #ef4444;
      --font-header: 'Outfit', sans-serif;
      --font-body: 'Plus Jakarta Sans', sans-serif;
    }

    * { box-sizing: border-box; margin: 0; padding: 0; }

    body {
      background-color: var(--bg-color);
      color: var(--text-primary);
      font-family: var(--font-body);
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 20px;
      background-image: 
        radial-gradient(circle at 10% 20%, rgba(217, 119, 6, 0.08) 0%, transparent 40%),
        radial-gradient(circle at 90% 80%, rgba(16, 185, 129, 0.05) 0%, transparent 40%);
    }

    .container {
      width: 100%;
      max-width: 950px;
      display: grid;
      grid-template-columns: 1.2fr 1fr;
      gap: 30px;
    }

    @media (max-width: 768px) {
      .container { grid-template-columns: 1fr; }
    }

    .card {
      background: var(--card-bg);
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
      border: 1px solid var(--border-color);
      border-radius: 24px;
      padding: 30px;
      box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
    }

    .title-area {
      text-align: center;
      margin-bottom: 25px;
    }

    .title-area h1 {
      font-size: 2.5rem;
      font-family: var(--font-header);
      background: linear-gradient(135deg, #fff 30%, #9ca3af 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      margin-bottom: 8px;
    }

    .title-area p { color: var(--text-secondary); font-size: 0.95rem; }

    .form-group { margin-bottom: 20px; }
    .form-group label {
      display: block;
      font-size: 0.85rem;
      color: var(--text-secondary);
      margin-bottom: 8px;
      font-weight: 500;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .input-row { display: grid; grid-template-columns: 1fr 1fr; gap: 15px; }

    input, select {
      width: 100%;
      background: rgba(255, 255, 255, 0.04);
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 12px;
      padding: 14px 16px;
      color: white;
      font-family: inherit;
    }

    input:focus, select:focus {
      outline: none;
      border-color: var(--primary-color);
      box-shadow: 0 0 0 3px var(--primary-glow);
    }

    .btn {
      width: 100%;
      background: linear-gradient(135deg, var(--primary-color) 0%, #b45309 100%);
      border: none;
      color: white;
      padding: 16px;
      font-size: 1rem;
      font-weight: 600;
      border-radius: 14px;
      cursor: pointer;
      box-shadow: 0 4px 20px var(--primary-glow);
      transition: all 0.2s;
    }

    .btn:hover { transform: translateY(-2px); filter: brightness(1.1); }

    .config-badge {
      background: rgba(255, 255, 255, 0.03);
      border-radius: 14px;
      padding: 16px;
      font-size: 0.85rem;
      border: 1px dashed rgba(255, 255, 255, 0.08);
      margin-top: 25px;
      line-height: 1.6;
    }

    .display-box { display: flex; flex-direction: column; align-items: center; justify-content: center; }

    .qr-frame {
      background: white;
      padding: 20px;
      border-radius: 20px;
      margin-bottom: 25px;
      width: 240px;
      height: 240px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .qr-placeholder { color: #6b7280; font-size: 0.85rem; }

    .status-badge {
      padding: 8px 16px;
      border-radius: 9999px;
      font-size: 0.85rem;
      font-weight: 600;
      text-transform: uppercase;
      margin-bottom: 20px;
      background: rgba(255, 255, 255, 0.05);
      color: var(--text-secondary);
    }

    .status-badge.pending {
      background: rgba(245, 158, 11, 0.15);
      color: #f59e0b;
      border: 1px solid rgba(245, 158, 11, 0.3);
    }

    .status-badge.success {
      background: rgba(16, 185, 129, 0.15);
      color: var(--success-color);
      border: 1px solid rgba(16, 185, 129, 0.3);
    }

    .copy-row {
      display: flex;
      align-items: center;
      background: rgba(255, 255, 255, 0.03);
      border: 1px solid rgba(255, 255, 255, 0.05);
      border-radius: 12px;
      padding: 8px 12px;
      width: 100%;
      margin-bottom: 12px;
    }

    .copy-label { font-size: 0.75rem; color: var(--text-secondary); width: 60px; }
    .copy-value {
      font-family: monospace;
      font-size: 0.8rem;
      color: var(--text-primary);
      flex-grow: 1;
      margin: 0 10px;
      word-break: break-all;
    }

    .copy-btn {
      background: rgba(255, 255, 255, 0.08);
      border: none;
      color: white;
      padding: 6px 10px;
      border-radius: 8px;
      cursor: pointer;
    }

    .copy-btn:hover { background: rgba(255, 255, 255, 0.15); }

    .status-terminal {
      width: 100%;
      background: rgba(0, 0, 0, 0.4);
      border-radius: 14px;
      padding: 15px;
      font-family: monospace;
      font-size: 0.75rem;
      height: 100px;
      overflow-y: auto;
      border: 1px solid rgba(255, 255, 255, 0.05);
      color: #34d399;
    }
  </style>
</head>
<body>

  <div class="title-area">
    <h1>KHQR Team Testing Portal</h1>
    <p>Dynamic generation and real-time verification with fixed preset credentials</p>
  </div>

  <div class="container">
    <div class="card">
      <h2 style="margin-bottom: 20px;">Generate Payment</h2>
      <div class="input-row">
        <div class="form-group">
          <label>Amount</label>
          <input type="number" id="amount" value="0.99" step="0.01" min="0.01">
        </div>
        <div class="form-group">
          <label>Currency</label>
          <select id="currency">
            <option value="USD">USD ($)</option>
            <option value="KHR">KHR (៛)</option>
          </select>
        </div>
      </div>
      <div class="form-group">
        <label>Bill Reference (Optional)</label>
        <input type="text" id="billNumber" placeholder="Leave empty for auto-generated">
      </div>
      <button id="generateBtn" class="btn">Generate KHQR Code</button>
      <div class="config-badge">
        <strong>Fixed Parameters Configured:</strong><br>
        • Account: <code style="color:#f59e0b">chim_chanoudom@aclb</code><br>
        • Merchant: <code>KHMERTV.FUN</code> (Phnom Penh)
      </div>
    </div>

    <div class="card display-box">
      <div class="status-badge" id="statusBadge">Idle</div>
      <div class="qr-frame" id="qrContainer">
        <div class="qr-placeholder" id="qrPlaceholder">Dynamic QR Will Appear Here</div>
      </div>
      <div class="copy-row">
        <span class="copy-label">MD5</span>
        <span class="copy-value" id="md5Val">--------------------------------</span>
        <button class="copy-btn" onclick="copyText('md5Val')">Copy</button>
      </div>
      <div class="copy-row">
        <span class="copy-label">QR Str</span>
        <span class="copy-value" id="qrStrVal">--------------------------------</span>
        <button class="copy-btn" onclick="copyText('qrStrVal')">Copy</button>
      </div>
      <div class="status-terminal" id="terminalLog">
        <p style="color:#60a5fa">> System initialized. Ready to generate KHQR.</p>
      </div>
    </div>
  </div>

  <script>
    let pollInterval = null;

    function addLog(message, type = 'success') {
      const log = document.getElementById('terminalLog');
      const time = new Date().toLocaleTimeString();
      const p = document.createElement('p');
      p.innerText = '[' + time + '] ' + message;
      log.appendChild(p);
      log.scrollTop = log.scrollHeight;
    }

    function copyText(elementId) {
      const val = document.getElementById(elementId).innerText;
      if (val.includes('---')) return;
      navigator.clipboard.writeText(val);
      addLog('Copied to clipboard!', 'info');
    }

    document.getElementById('generateBtn').addEventListener('click', async () => {
      if (pollInterval) clearInterval(pollInterval);
      document.getElementById('qrContainer').innerHTML = '';
      
      const amount = document.getElementById('amount').value;
      const currency = document.getElementById('currency').value;
      const billNumber = document.getElementById('billNumber').value;
      const badge = document.getElementById('statusBadge');
      
      badge.className = 'status-badge pending';
      badge.innerText = 'Generating...';
      addLog('Generating payment for ' + amount + ' ' + currency + '...', 'info');

      try {
        const response = await fetch('/api/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ amount, currency, billNumber })
        });
        const data = await response.json();
        
        if (data.success) {
          new QRCode(document.getElementById('qrContainer'), {
            text: data.qr,
            width: 200,
            height: 200,
            correctLevel: QRCode.CorrectLevel.L
          });
          document.getElementById('md5Val').innerText = data.md5;
          document.getElementById('qrStrVal').innerText = data.qr;
          
          badge.className = 'status-badge pending';
          badge.innerText = 'Pending Payment';
          addLog('KHQR generated. MD5: ' + data.md5);
          
          startPolling(data.md5);
        } else {
          throw new Error(data.error);
        }
      } catch (err) {
        badge.className = 'status-badge';
        badge.innerText = 'Failed';
        document.getElementById('qrContainer').innerHTML = '<div class="qr-placeholder" style="color:var(--danger-color)">Error generating QR</div>';
        addLog('Error: ' + err.message, 'err');
      }
    });

    function startPolling(md5) {
      const badge = document.getElementById('statusBadge');
      pollInterval = setInterval(async () => {
        try {
          const response = await fetch('/api/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ md5 })
          });
          const data = await response.json();
          if (data && data.responseCode === 0) {
            clearInterval(pollInterval);
            badge.className = 'status-badge success';
            badge.innerText = 'Paid Successfully ✅';
            addLog('🎉 TRANSACTION PAID SUCCESSFULLY!', 'success');
          } else {
            addLog('Checking transaction status: Unpaid...', 'info');
          }
        } catch (err) {}
      }, 5000);
    }
  </script>
</body>
</html>
`;

// =========================================================================
// 4. API SERVER (Serving routes and page HTML)
// =========================================================================

function startWebServer() {
  const app = express();
  app.use(express.json());

  // Serve Homepage directly from memory template
  app.get('/', (req, res) => {
    res.send(getHtmlPage());
  });

  // Generate dynamic QR API
  app.post('/api/generate', (req, res) => {
    const { amount, currency, billNumber } = req.body;
    const result = generateKHQR(parseFloat(amount) || 0.99, currency, billNumber);
    res.json(result);
  });

  // Verify status API
  app.post('/api/verify', async (req, res) => {
    const { md5 } = req.body;
    if (!md5) return res.status(400).json({ error: 'MD5 is required' });
    const result = await verifyTransaction(md5);
    res.status(result.statusCode).json(result.data || { error: result.error });
  });

  const PORT = 3030;
  app.listen(PORT, () => {
    console.log(`\n🖥️  KHQR Testing Portal available at: http://localhost:${PORT}`);
    console.log(`💡 To run CLI verify instead, use: node server.js verify <md5_hash>\n`);
  });
}

// =========================================================================
// 5. CLI INTERFACE (Command line argument routing)
// =========================================================================

async function handleCli(cmd) {
  if (cmd === 'verify') {
    const md5 = process.argv[3];
    if (!md5) {
      console.error('\n❌ Please provide MD5 hash. Usage: node server.js verify <md5>');
      process.exit(1);
    }
    console.log(`📡 Sending verification request for MD5: ${md5}...`);
    const result = await verifyTransaction(md5);
    if (result.success) {
      console.log('\n✅ Response Success:', JSON.stringify(result.data, null, 2));
    } else {
      console.error('\n❌ Request Failed:', result.error);
    }
  } else {
    console.log(`
  🛠️ KHQR CLI Testing Interface
  
  Usage:
    node server.js verify <md5>   Verify a transaction status by MD5
    node server.js                 Start the web testing portal
    `);
  }
}

// =========================================================================
// 6. MAIN CONTROLLER (Detects CLI run vs Web run)
// =========================================================================
const command = process.argv[2];

if (command) {
  handleCli(command);
} else {
  startWebServer();
}
