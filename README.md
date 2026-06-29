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
- **User Authentication:** Secure JWT-based login and registration.
- **Transaction Tracking:** Log income and expenses easily.
- **Budget Management:** Set and track budgets with visual progress indicators.
- **Smart Receipts:** Upload receipts to automatically extract expense data via OCR.
- **AI Financial Advisor:** Integrated Google Gemini AI to analyze spending habits and provide personalized advice.
- **Reminders & Notifications:** Never miss a due date with automated alerts.
- **Savings & Dues:** Track savings goals and money owed to/by friends.
- **Admin Dashboard:** Manage users, platform support, and system reviews.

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
| `POST` | `/api/auth/register` | Register a new user | No |
| `POST` | `/api/auth/login` | Login user | No |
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
