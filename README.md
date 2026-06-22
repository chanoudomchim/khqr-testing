# 🏦 Consolidated KHQR Testing Portal

A self-contained, single-file utility tool built for the **KHMERTV.FUN** team to dynamically generate KHQR codes and test transaction checking with fixed preset parameters.

---

## 📂 Project Structure
There is only one primary code file in this setup:
* **[server.js](file:///home/chimchanoudom/Documents/movies/KHQR-testing/server.js)** — Contains all configuration presets, KHQR logic, Express server, CLI interface, and HTML web interface.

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

## 💻 How to Use

### 1. Launch the UI Web Portal
Start the unified server to run the interactive test page:
```bash
npm start
```
👉 Open your browser at **[http://localhost:3030](http://localhost:3030)**

### 2. Run CLI Verification
To check the status of any transaction via MD5 without launching the browser, run:
```bash
node server.js verify <md5_hash>
```
For example:
```bash
node server.js verify e7376f2a3beef435b6c864e0ba6b37b2
```
