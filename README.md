# Safety Quality Assurance (SQA) Web Application

A clean, modern, mobile-friendly, PWA-ready Safety Quality Assurance (SQA) field inspection web application built for Sabah Electricity field engineering workflows.

## Features
- **4-Tab Inspection Workflow:** Header (with Calendar picker, Sync Time Now, CSQA reminder banner, dynamic Team Members), Sections (16 exact SQA items with Safe/Unsafe counters, Immediate Correction, Work Prohibition Notice, and quick `N/A`), Summary (real-time score calculation & compliance badges), and Comments & Photo Attachments.
- **Compliance Scoring:** `100% Compliant` (Green) vs `< 100% Critical / Action Required` (Red), with live sticky summary bar.
- **Offline-Ready PWA:** `localStorage` auto-save ("Save as Draft"), Service Worker offline caching, and installable Web App Manifest.
- **A4 PDF Export & WhatsApp Sharing:** Client-side A4 PDF report generation (`jsPDF` + `jspdf-autotable`) with Sabah Electricity logo, score summary box, 16-item table, comments, 2-column photo evidence grid, auto-naming (`SQA_Report_[WorkLocation]_[YYYY-MM-DD].pdf`), and one-click WhatsApp sharing.

## Running Locally
- Open `index.html` directly in any modern browser, or serve the folder over HTTP/HTTPS (e.g., GitHub Pages) for full PWA offline & install features.

---
*This app was developed by Penzi*
