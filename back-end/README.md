# CampusSpend Backend

REST API and backend services for **CampusSpend** and **CampusSpend Pro**. Built with Node.js, Express, PostgreSQL, and Google Gemini AI.

## Features

- **Authentication & Security:** JWT authentication, bcryptjs password hashing, role-based access control (Admin/User), passwordless Email OTP login for registered users (`/api/auth/request-login-otp`, `/api/auth/verify-login-otp`), and secure OTP verification via Brevo / Resend.
- **Financial Services:** Transactions management, budget limit tracking, automated threshold utilization alerts, savings contributions, and EMI/dues scheduling.
- **Budget Rollover Engine:** Automated and on-demand month-end budget rollover service that sweeps unspent budget into target savings goals with priority weighting and migration safety checks.
- **AI Financial Intelligence (CampusSense):** Google Gemini AI integration for transaction pattern analysis, anomaly detection, and automated smart receipt OCR processing.
- **Automated Cron Jobs:** Scheduled auto-sweep jobs, reminder notifications, and budget utilization checks.

## Tech Stack

- **Runtime:** Node.js & Express.js
- **Database:** PostgreSQL (Neon Serverless Postgres)
- **AI / LLM:** Google Generative AI (Gemini)
- **Email Service:** Brevo / Resend
- **File Uploads:** Multer

## Setup & Running

1. **Install Dependencies:**
   ```bash
   npm install
   ```

2. **Environment Variables:**
   Create a `.env` file in the root:
   ```env
   PORT=5000
   DATABASE_URL=your_postgresql_connection_string
   JWT_SECRET=your_jwt_secret
   BREVO_API_KEY=your_brevo_api_key
   BREVO_SENDER_EMAIL=your_sender_email
   GEMINI_API_KEY=your_gemini_api_key
   ```

3. **Start the Server:**
   ```bash
   npm run dev
   ```

## License

MIT License. See [LICENSE](../LICENSE) for details.
