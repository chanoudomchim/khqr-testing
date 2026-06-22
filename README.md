# 🏦 KHQR Consolidated Testing Portal

A simplified, single-script testing portal built for the **KHMERTV.FUN** team to test dynamic KHQR generation and transaction checking with pre-configured parameters.

---

## ⚙️ Configuration & Preset Parameters
The app is pre-configured with:
- **Bakong Account ID**: `chim_chanoudom@aclb`
- **Merchant Name**: `KHMERTV.FUN`
- **Merchant City**: `Phnom Penh`
- **Verify Proxy**: `https://ktvfunapi.serssetec.uk/api/verify`

---

## 🚀 Setup & Installation
Navigate to this directory and install the dependencies:
```bash
cd KHQR-testing
npm install
```

---

## 💻 How to Run

### 1. Launch the UI Web Portal
Run the server to start the interactive test page:
```bash
npm start
```
👉 Open your browser at **[http://localhost:3030](http://localhost:3030)**

### 2. Run CLI Verification
To quickly check the status of any transaction via MD5 without launching the browser, run:
```bash
node server.js verify <md5_hash>
```
For example:
```bash
node server.js verify e7376f2a3beef435b6c864e0ba6b37b2
```
