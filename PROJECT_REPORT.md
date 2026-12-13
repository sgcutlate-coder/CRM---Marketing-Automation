# Internship Project Report — Marketing Automation System (CRM)

**Task ID:** WD-CRM-005 | **Student Code:** DAS-CRM-005  
**Program:** Free Web Development Internship Online — Data Alcott Systems  
**Project Name:** MarketAuto CRM  

---

## 1. Objective
The objective of this project was to design and develop a complete, responsive **Marketing Automation System (CRM)** web application using core frontend technologies (**HTML5, CSS3, and Vanilla JavaScript**) without relying on an external database. The platform empowers businesses to plan, launch, and evaluate email marketing campaigns, manage segmented subscriber lists, build reusable email templates, automate customer journeys, capture leads through landing pages, and analyze marketing Return on Investment (ROI).

---

## 2. Technology Stack
- **HTML5**: Semantic structural landmarks (`<aside>`, `<header>`, `<main>`, `<section>`), accessible forms, and modal dialogs.
- **CSS3**: CSS custom properties for theming (`#DC2626` Red, `#FFFFFF` White, `#FDF8F8` Light Gray) plus a persisted **Dark Mode** palette, responsive Grid/Flexbox layouts, mobile drawer navigation, and `@media print` rules for PDF reporting.
- **JavaScript (Vanilla ES6+)**: Object/array-based state management (`data.js`), HTML5 `<canvas>` data visualizations (`charts.js`), and interactive CRUD/routing logic (`script.js`) backed by `localStorage`.

---

## 3. Core Modules & Implemented Features
1. **Dashboard**: Displays real-time KPI cards (Total Campaigns, Active Subscribers, Avg. Open Rate, Avg. Click Rate, ROI), an Email Performance dual-line chart, Subscriber Growth bar chart, Recent Campaigns overview, and Quick Actions.
2. **Campaign Management**: Supports full CRUD operations (Create, Edit, Duplicate, Delete, Launch), 5 lifecycle statuses (`Draft`, `Scheduled`, `In Progress`, `Completed`, `Cancelled`), live search, status/type filters, and simulated A/B subject-line testing.
3. **Email Templates**: Features a dual-mode editor (**Visual Block Builder** and **HTML Source**), Desktop/Mobile responsive preview switcher, and a simulated Test Email sender.
4. **Subscriber List**: Includes audience segmentation chips (`Engaged Subscribers`, `VIP Customers`, `New Leads`, `Cart Abandoners`), search/status filtering, and CSV Import/Export functionality.
5. **Campaign Analytics**: Visualizes per-campaign open/click comparisons and overall delivery/bounce breakdowns alongside an A/B test winner table.
6. **Automation Workflows**: Provides a visual node pipeline (`Trigger → Delay → Actions`) with Active/Paused toggles, CRUD editing, and simulated workflow test runs.
7. **Landing Pages**: Allows building and publishing opt-in landing pages with an interactive live form that captures leads directly into the subscriber database.
8. **Reports & ROI**: Calculates campaign spend, attributed revenue, conversions, and ROI %, with one-click CSV download and Print/Save-to-PDF support.
9. **User Management**: Implements simulated login/registration, profile editing, multi-account switching, and a demo data reset control.

---

## 4. Learning Outcomes
- **State-Driven UI Architecture**: Learned how to structure single-page multi-view applications in pure JavaScript using centralized state, event delegation, and `localStorage` persistence.
- **Custom Data Visualization**: Built responsive, HiDPI-scaled `<canvas>` line, bar, grouped bar, and donut charts without external charting libraries.
- **Responsive & Accessible Web Design**: Implemented a desktop-to-mobile collapsible sidebar drawer, fluid tables, keyboard/ARIA-friendly modals, and theme switching via CSS variables.
- **Data Portability & Security**: Practiced CSV parsing/generation in the browser and HTML escaping to prevent XSS when rendering user-entered data.

---

## 5. Challenges & Solutions
- **Challenge 1: Keeping charts crisp across screen sizes and Dark Mode.**  
  *Solution*: Created a `setupCanvas` helper in `charts.js` that scales by `window.devicePixelRatio`, reads CSS variables dynamically at draw time, and re-renders on window resize or theme toggle.
- **Challenge 2: Synchronizing a visual email block builder with raw HTML.**  
  *Solution*: Built a structured block array (`hero`, `text`, `cta`, `divider`) that compiles cleanly into inline-styled email HTML on every edit while still allowing direct HTML customization.
- **Challenge 3: Making the frontend-only CRM feel realistic across modules.**  
  *Solution*: Connected the modules together—launching a campaign computes audience-scaled metrics, submitting a landing page form adds a real subscriber to the selected segment, and ROI reports aggregate live campaign budgets and revenue.
