# Anshul Kharola — Yoga Coaching Application Setup Guide

## 1. Add Anshul's Photograph

Place Anshul's photograph at:

```text
public/images/anshul-yoga.jpg
```

The page loads `/images/anshul-yoga.jpg` directly. Until that file is added, a calm neutral placeholder is displayed.

---

## 2. Create the Google Sheet

1. Go to [Google Sheets](https://sheets.google.com) and create a new spreadsheet.
2. Rename the spreadsheet to:
   **`Anshul Kharola - Yoga Student Applications`**

---

## 3. Add the Google Apps Script Backend

1. In that Google Sheet, open **Extensions → Apps Script**.
2. Delete any default starter code in `Code.gs`.
3. Paste the entire contents of [`google-apps-script/Code.gs`](./google-apps-script/Code.gs).
4. Verify `NOTIFICATION_EMAIL` at the top of `Code.gs` is `Kharolayuko@gmail.com` (or set a Script Property `NOTIFICATION_EMAIL` in **Project Settings → Script Properties**).
5. Save the project (Ctrl+S / Cmd+S).

---

## 4. Deploy as a Web App

1. Click **Deploy → New deployment**.
2. Click the gear icon next to **Select type** and choose **Web app**.
3. Set:
   - **Description**: `Yoga Application Webhook v1`
   - **Execute as**: `Me (Kharolayuko@gmail.com)`
   - **Who has access**: `Anyone`
4. Click **Deploy**, authorize the requested Google Sheets and Mail permissions when prompted, and copy the **Web app URL** (it starts with `https://script.google.com/macros/s/.../exec`).

> **Note:** Whenever you edit `Code.gs` later, choose **Deploy → Manage deployments → Edit → New version** so the live URL runs your updated script.

---

## 5. Connect the React Frontend

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
2. Set your deployed Web App URL:
   ```env
   VITE_APPS_SCRIPT_URL=https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec
   ```
3. Start the app or build for production:
   ```bash
   npm install
   npm run dev
   ```
4. Submit a test application and confirm:
   - A new row appears in **Anshul Kharola - Yoga Student Applications** with all 20 columns populated.
   - An HTML email arrives at `Kharolayuko@gmail.com` with subject `New Yoga Student Application - [Student Name]`.
   - Clicking **SUBMIT MY APPLICATION** without a configured URL displays an error banner with a **Retry** button while keeping all answers intact.
