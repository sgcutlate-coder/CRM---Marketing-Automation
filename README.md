# MarketAuto CRM — Marketing Automation System (`WD-CRM-005`)

**Internship Program:** Free Web Development Internship Online — Data Alcott Systems  
**Task ID:** `WD-CRM-005` | **Student Code:** `DAS-CRM-005`  
**Task Submission Blog Link:** https://www.freeinternships.in/blog/

---

## Project Overview
**MarketAuto CRM** is a responsive, frontend-only Marketing Automation System built with **HTML5, CSS3, and Vanilla JavaScript**. It enables marketing teams to manage multi-status email campaigns, design reusable templates, segment subscribers, automate multi-step drip workflows, build lead-capturing landing pages, visualize analytics, and export ROI reports—with full `localStorage` persistence and zero backend/database dependencies.

---

## Key Features Implemented

### Core Modules
1. **Dashboard**: Real-time KPI cards (Campaigns, Active Subscribers, Avg Open Rate, Avg Click Rate, Estimated ROI), Email Performance trend chart, Subscriber Growth bar chart, Recent Campaigns table, and Quick Actions.
2. **Campaign Management**: Full CRUD (Create, Edit, Duplicate, Delete, Launch), 5 campaign statuses (`draft`, `scheduled`, `in-progress`, `completed`, `cancelled`), search & status/type filters, and simulated A/B subject line testing.
3. **Email Templates**: Visual Block Builder (Hero, Paragraph, CTA, Divider) + HTML Source editor, live Desktop/Mobile preview modal, and simulated Test Email send.
4. **Subscriber List**: Audience segmentation chips (`All Subscribers`, `Engaged Subscribers`, `VIP Customers`, `New Leads`, `Cart Abandoners`), search/status filtering, Add/Edit/Delete, CSV Import (file upload or paste), and CSV Export.
5. **Campaign Analytics**: Engagement comparison grouped bar chart, delivery/bounce donut chart, conversion metrics, and A/B test winner breakdown.
6. **Automation Workflows**: Visual Trigger → Delay → Action node pipelines (Welcome Journey, Abandoned Cart Recovery, Lead Nurture), Activate/Pause toggle, Test Run simulation, and CRUD.
7. **Landing Pages**: Create, edit, publish/unpublish opt-in pages and test live lead capture forms that directly add subscribers into the CRM.
8. **Reports & ROI**: Spend vs. Revenue attribution chart, overall ROI % calculation, Executive Summary, CSV export, and Print / Save as PDF support.
9. **User Management**: Simulated Login/Register modal, team account switcher, profile editor, and Demo Data Reset.

### Bonus Features
- Zero-dependency Canvas Data Visualizations (`charts.js`)
- Dark Mode Toggle (persisted in `localStorage`)
- Email Desktop/Mobile Preview & Test Send Simulation
- CSV Import/Export + Printable PDF Reports
- Live Lead-Capture Landing Page Builder
- Simulated A/B Testing & Audience Segmentation

---

## Tech Stack
- **HTML5**: Semantic layout, accessible ARIA modals, responsive views
- **CSS3**: Custom properties (`#DC2626` primary red, `#FFFFFF` surface, `#FDF8F8` canvas), Flexbox & CSS Grid, responsive breakpoints, dark mode, print stylesheet
- **JavaScript (ES6+)**: Modular state management, `localStorage` persistence, HiDPI Canvas charts, DOM event delegation

---

## Project Structure
```text
marketing-automation-system/
├── index.html          # Semantic HTML5 shell, 9 views, and interactive modals
├── style.css           # Light/Dark themes, responsive layout, print styles
├── data.js             # Initial JS arrays/objects + localStorage persistence
├── charts.js           # Custom HiDPI Canvas line, bar, grouped, and donut charts
├── script.js           # Application controller, routing, CRUD, CSV & simulations
├── README.md           # Project documentation and setup guide
└── PROJECT_REPORT.md   # 1–2 page internship project report
```

---

## Getting Started / Setup
1. Clone or download this repository:
   ```bash
   git clone https://github.com/your-username/marketing-automation-system.git
   cd marketing-automation-system
   ```
2. Open `index.html` directly in any modern browser **or** serve locally:
   ```bash
   npx serve .
   # or
   python -m http.server 8080
   ```
3. Deploy to **GitHub Pages**, **Netlify**, or **Vercel** with zero build steps.

---

## Submission Checklist
- [x] Dashboard with campaign statistics
- [x] Campaign list with search/filter & CRUD
- [x] Email template management + preview/test
- [x] Subscriber list management + segmentation + CSV import/export
- [x] Campaign analytics (open/click/bounce rates + A/B testing)
- [x] Automation workflows
- [x] Landing pages & Reports/ROI
- [x] Responsive design (Desktop & Mobile) + Dark Mode
- [x] Clean, commented code & Project Report
- [x] Push to public GitHub repository
- [x] Deploy live site & record 3–5 min YouTube walkthrough
- [x] Submit post at https://www.freeinternships.in/blog/
