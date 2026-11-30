# CampusSpend Front-End

This directory contains the front-end application for the **CampusSpend Expense Tracker** & **CampusSpend Pro**. It provides the user interface for tracking and managing expenses, allowing users to interact with their data seamlessly. The UI design is based on the [Figma Mockups](https://www.figma.com/design/x7krZ6eFrAIfqpO7vWtwPK/CampusSpend-Expense-Tracker-UI).

## Key Frontend Features

- **Dual Mode System:** Seamless switching between Student Mode and Employee Mode (`CampusSpend Pro`).
- **Dynamic Accent Color Picker:** Palette selector with real-time CSS Custom Property injection (Coral, Royal, Electric, Cyan, Emerald, Vibrant) and persistent selection in `localStorage`.
- **Dynamic Tab Favicon:** Real-time SVG favicon update reflecting the active accent color.
- **Atmospheric Background Image Slideshow:** Curated, auto-rotating hero background slider with mode-aware visuals (student campuses/libraries vs. corporate architecture/boardrooms), smooth Ken Burns zoom, and high-contrast scrim overlays.
- **Translucent Glassmorphic Floating Navbar:** Floating navigation bar with responsive backdrop blur (`backdrop-blur-md`) and auto-contrast adjustments on scroll.
- **Modernized Dark Mode Auth Forms:** Unified input styling, browser autofill styling resets, and modern segmented mode selector.
- **Interactive Financial Visualizations:** Monthly spend breakdowns by payment mode (UPI, Cash, Card), budget utilization alerts, and Recharts analytics.

## Development Setup

To run the front-end locally, follow these steps:

1. **Install Dependencies:**
   ```bash
   npm install
   ```

2. **Environment Configuration:**
   Create a `.env` file in this directory:
   ```env
   VITE_API_URL=http://localhost:5000/api
   ```

3. **Start the Development Server:**
   ```bash
   npm run dev
   ```

4. **Production Build:**
   ```bash
   npm run build
   ```

The application will run at `http://localhost:5173`, connecting to the back-end APIs.