# Mandi Price Tracker

A lightweight web interface built with HTML, CSS, and vanilla JavaScript to view wholesale agricultural mandi prices from **Agmarknet** via `data.gov.in`, designed as a modular component for **Agri Vision AI**.

## Features
- Filter mandi prices by **State**, **District**, and **Commodity**.
- Client-side API key input stored locally in `localStorage` (no hardcoded keys in source files).
- Automatic fallback to `data/mandis.json` when no API key is provided or during offline/demo viewing.
- Olive-and-cream UI aligned with the Agri Vision AI visual theme.

## Repository Structure
- `index.html` — Page structure and filter controls
- `styles.css` — Olive and cream styling and responsive layout
- `app.js` — API querying, filtering, rendering, and fallback logic
- `data/mandis.json` — Sample fallback mandi price records

## Deployment (GitHub Pages)
1. Push these files to your GitHub repository.
2. Go to **Settings → Pages** and select your branch (`main`) and root folder (`/`) to publish.
