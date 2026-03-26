## 📄 Scan2Sheet: OCR Automation Studio

Scan2Sheet is a mobile-first Next.js application designed to automate data extraction from medical patient screenshots directly into Google Sheets. Using browser-side OCR (Tesseract.js), it bypasses server timeouts and provides a real-time editable preview before final synchronization.

### 🚀 Features

Multi-Image Processing: Upload or take photos of multiple screenshots at once.

Client-Side OCR: High-speed text extraction using Tesseract.js.

Intelligent Parsing: Custom Regex to extract Patient Name, ID, and Episode ID.

Duplicate Detection: Checks for existing IDs in the current session and the Google Sheet.

Mobile Optimized: Touch-friendly UI with progress tracking and haptic-style feedback.

### 🛠️ Tech Stack

Framework: Next.js 16 (App Router)

Language: TypeScript

Styling: Tailwind CSS + Lucide Icons

OCR: Tesseract.js

Backend: Google Sheets API (via Googleapis)

Hosting: Vercel (Serverless)

### ⚙️ Setup & Installation

#### 1. Clone & Install

Bash
git clone <your-repo-url>
cd scan2sheet
npm install

#### 2. Google Cloud Setup

Create a project in the Google Cloud Console.

Enable Google Sheets API.

Create a Service Account and download the JSON Key.

Crucial: Open your Google Sheet and "Share" it with the client_email found in your JSON key as an Editor.

#### 3. Environment Variables (.env.local)

Create a file in the root directory and add:

Code snippet

# The ID from your Sheet URL: /d/SPREADSHEET_ID/edit

SPREADSHEET_ID=your_id_here

# From your Service Account JSON

GOOGLE_SHEETS_CLIENT_EMAIL=your-service-account@project.iam.gserviceaccount.com

# The entire Private Key string (include the quotes)

GOOGLE_SHEETS_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYourKey...\n-----END PRIVATE KEY-----\n"

### ☁️ Deploying to Vercel

Connect your GitHub repository to Vercel.

Add the three environment variables above in Project Settings > Environment Variables.

Note: When pasting the PRIVATE_KEY into Vercel, do not include the surrounding double quotes, but keep the \n characters intact.

### 📁 Folder Structure

/app/page.tsx: The main mobile-first UI and OCR logic.

/app/actions/sheet.ts: Secure Server Action for Google Sheets communication.

/public: Static assets and Tesseract worker files.

### 📝 License

MIT - Feel free to use this for personal or professional automation.
