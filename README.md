# 📊 CampusSpend

> A comprehensive student expense tracker and financial management system.

![Project Banner](assets/banner.png)

<p align="center">

<!-- Badges -->
![License](https://img.shields.io/badge/License-MIT-blue.svg)
![React](https://img.shields.io/badge/React-18.3-blue)
![NodeJS](https://img.shields.io/badge/Node.js-Express-green)
![PostgreSQL](https://img.shields.io/badge/Database-PostgreSQL-blue)

</p>

---

## 🌐 Live Demo

| Application | Link |
|-------------|------|
| 🚀 Live Website | https://campusspend.vercel.app |


---

## 📖 Table of Contents

- Overview
- Problem Statement
- Solution
- Features
- Screenshots
- Demo
- Tech Stack
- System Architecture
- Folder Structure
- Installation
- Environment Variables
- Usage
- API Endpoints
- Security Features
- Performance Optimizations
- Future Enhancements
- Contributing
- License
- Author
- Contact

---

# 📌 Overview
CampusSpend is a full-stack financial management application tailored for students. It simplifies tracking daily expenses, managing budgets, tracking savings and dues, and provides AI-driven financial insights using Google Gemini.

---

# ❗ Problem Statement
Students often struggle to manage their limited finances effectively. Tracking daily expenses, rent, dues, and savings across multiple platforms is tedious, and many lack the financial literacy to make proper budgeting decisions.

---

# 💡 Solution
CampusSpend provides an all-in-one centralized platform to track all sources of income and expenses. With built-in AI insights, automated receipt scanning (OCR), and comprehensive dashboard analytics, it empowers students to make smarter financial decisions.

---

# ✨ Key Features
- **Dual User Modes (Student & CampusSpend Pro):**
  - **Student Mode:** Tailored for student life with expense tracking, pocket money, dues, savings goals, and personalized budgeting.
  - **Employee Mode (`CampusSpend Pro`):** Tailored for working professionals with salary management, tax/deductions, EMIs, loans, and investment planning.
- **App Preloader & Instant Cross-Module Sync:**
  - Full-screen branded loading screen with real initialization progress animation (0% to 100%) and session phase indicators.
  - Centralized global data caching (`AppDataContext`) enabling instant (0ms delay) navigation across Dashboard, Transactions, Budgets, and Savings without per-page reload spinners.
  - Optimistic mutations with automatic rollback ensuring real-time cross-module synchronization whenever transactions, budgets, or savings goals are updated.
- **Automated Budget Rollover to Savings Goals:**
  - Automated end-of-month unspent budget sweep that transfers leftover funds directly into primary savings goals.
  - Priority weight allocation system and one-click manual sweep capabilities with real-time celebratory rollover banners.
- **Responsive Create/Edit Savings Goal Modals:**
  - Three-zone modal architecture (`Header`, `Scrollable Body`, `Sticky Footer`) with `max-h-[90vh]` bounds, dedicated scrollbars, and compact icon selector grid ensuring controls and actions never cut off on any screen size.
- **Dynamic Accent Color Picker:** Customize primary theme colors on the fly (Coral, Royal, Electric, Cyan, Emerald, Vibrant) with real-time CSS variable updates across buttons, gradients, glows, and active tabs (exclusive to Student mode; locks to professional blue in Employee mode).
- **Dynamic Browser Favicon:** Browser tab wallet favicon updates dynamically in real time to match the active accent theme.
- **Atmospheric Background Image Slideshow:** Curated, auto-rotating hero background slider with mode-aware visuals (student campuses/libraries for Student mode; modern architecture/boardrooms for Employee mode), smooth Ken Burns zoom, and high-contrast scrim overlays.
- **Translucent Glassmorphic Navbar:** Modern floating navigation bar with responsive backdrop blur (`backdrop-blur-md`) and auto-contrast adjustments on scroll.
- **Modernized Dark Mode Auth Forms & Passwordless OTP Login:**
  - Unified input styling, browser autofill styling resets, and modern segmented Student/Employee selector.
  - Passwordless Email OTP sign-in option for registered users (`Password` / `Email OTP` switcher with 6-digit verification and cooldown resend).
  - Sleek in-form error alert banners, input error highlighting, and global `Sonner` toast notifications replacing native browser alerts.
- **Smart Receipts (OCR):** Upload physical or digital receipts to automatically extract transaction details via OCR (Tesseract.js).
- **AI Financial Advisor (CampusSense):** Integrated Google Gemini AI to analyze spending patterns, detect anomalies, and offer personalized advice.
- **Monthly Budgeting & Analytics:** Current-month scoped budget utilization and analytics insights with Month/Year selectors, category spend breakdowns (UPI, Card, Cash), and interactive Recharts visualizations.
- **Savings Goals & Dues:** Set savings targets with progress bars and track debts/money owed to friends or colleagues.
- **Reminders & Push Notifications:** Automated alerts for upcoming bills, EMI dues, and budget threshold milestones.
- **Admin Management Console:** Dedicated administration portal for user oversight, platform analytics, reviews, and support inquiries.

---

# 📸 Screenshots

### Landing Page
*(Add Screenshot here)*

### Dashboard
*(Add Screenshot here)*

### Add Transaction
*(Add Screenshot here)*

### Expense History
*(Add Screenshot here)*

### Budget Tracker
*(Add Screenshot here)*

### Analytics
*(Add Screenshot here)*

### Profile
*(Add Screenshot here)*

### Mobile View
*(Add Screenshot here)*

---



---

# 🛠️ Tech Stack

| Category | Technology |
|----------|------------|
| Frontend | React, Vite, Tailwind CSS, Material UI, Radix UI, Framer Motion |
| Backend | Node.js, Express.js |
| Database | PostgreSQL |
| Authentication | JSON Web Tokens (JWT), bcryptjs |
| Charts | Recharts |
| APIs | Google Generative AI (Gemini), Brevo (Emailing) |
| Deployment | Vercel (Frontend), Neon (Database) |
| Tools | Tesseract.js (OCR), jsPDF |

---

# 🏗️ System Architecture

Architecture Diagram Placeholder

---

# 📂 Folder Structure

```text
CampusSpend/
│
├── front-end/
│   ├── public/
│   ├── src/
│   │   ├── api/
│   │   ├── app/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── styles/
│   │   └── utils/
│   ├── package.json
│   └── ...
│
├── back-end/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   └── utils/
│   ├── package.json
│   └── ...
│
├── Acknowledgements.txt
├── LICENSE
└── README.md
```

---

# ⚙️ Installation

## Clone Repository

```bash
git clone https://github.com/HimakarPisipati/CampusSpend.git
cd CampusSpend
```

## Frontend Setup

```bash
cd front-end
npm install
npm run dev
```

## Backend Setup

```bash
cd back-end
npm install
npm run dev
```

---

# 🔐 Environment Variables

## Backend (`back-end/.env`)
```env
PORT=5000
DATABASE_URL=your_postgresql_connection_string
JWT_SECRET=your_jwt_secret
BREVO_API_KEY=your_brevo_api_key
BREVO_SENDER_EMAIL=your_sender_email
ENCRYPTION_KEY=your_encryption_key
GEMINI_API_KEY=your_gemini_api_key
```

## Frontend (`front-end/.env`)
```env
VITE_API_URL=http://localhost:5000/api
```

---

# 🚀 Usage
1. Make sure your PostgreSQL database is running.
2. Start the backend server (`npm run dev` in `back-end`).
3. Start the frontend development server (`npm run dev` in `front-end`).
4. Open your browser and navigate to `http://localhost:5173`.
5. Create an account and start tracking your expenses!

---

# 📡 API Endpoints

| Method | Endpoint | Description | Auth |
| ------ | -------- | ----------- | ---- |
| `POST` | `/api/auth/signup` | Register a new user | No |
| `POST` | `/api/auth/login` | Login user with password | No |
| `POST` | `/api/auth/request-login-otp` | Request passwordless Email OTP for registered user | No |
| `POST` | `/api/auth/verify-login-otp` | Verify Email OTP and sign in | No |
| `GET`  | `/api/transactions` | Get user transactions | Yes |
| `POST` | `/api/transactions` | Add new transaction | Yes |
| `GET`  | `/api/budgets` | Get user budgets | Yes |
| `POST` | `/api/receipts/upload` | Process receipt image | Yes |
| `POST` | `/api/ai/chat` | Chat with AI advisor | Yes |

*(More endpoints exist for savings, dues, salary, reminders, etc.)*

---

# 🔒 Security Features
- Password hashing using `bcryptjs`.
- Secure route protection using JWT Middleware.
- Cross-Origin Resource Sharing (CORS) configured for specific domains.
- Request payload size limits to prevent abuse.

---

# ⚡ Performance Optimizations
- Fast frontend builds using Vite.
- Database indexing for rapid queries.
- Pagination for transaction histories.

---

# 📈 Scalability
- Separated frontend (React) and backend (Express) architecture.
- Ready for deployment on scalable cloud providers (Vercel, AWS, Render).
- Configurable PostgreSQL connection pooling.

---



# 🚀 Deployment

| Service  | URL |
| -------- | --- |
| Frontend | Vercel |
| Backend  | Render  |
| Database | Neon |

---

# 🛣️ Future Enhancements

* [ ] Add recurring transactions.
* [ ] Implement OAuth (Google/GitHub login).
* [ ] Export reports to CSV/Excel.


---

# 🤝 Contributing
Contributions, issues, and feature requests are welcome!
Feel free to check [issues page](https://github.com/HimakarPisipati/CampusSpend/issues).

---

# 📜 License
This project is [MIT](https://choosealicense.com/licenses/mit/) licensed.

---

# 👨💻 Author

| Platform  | Link |
| --------- | ---- |
| GitHub    | https://github.com/HimakarPisipati |
| LinkedIn  | https://linkedin.com/in/pisipatihimakar |

| Email     | pisipatihimakar@gmail.com |

---

# 📬 Contact
For inquiries, please email: campusspend@gmail.com

---

# ⭐ Support
If you found this project useful, please consider giving it a **Star ⭐**.

---

# 🙏 Acknowledgements
Please see the [Acknowledgements.txt](./Acknowledgements.txt) file for a full list of third-party libraries, assets, and copyrighted content used in this project.

---

<p align="center">
Made with ❤️ by <b>Himakar Pisipati</b>
</p>
