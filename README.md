# ☕ Chai Culture — Coming Soon Landing Page

A premium, responsive **“Coming Soon” landing page** for **Chai Culture**, a fictional Indian chai brand inspired by royal traditions and heritage.  
The project focuses on elegant design, clean code, and a refined user experience across devices.

---

## ✨ Features

- Royal, heritage-inspired UI with warm cream, brown, and gold tones  
- Minimal and elegant layout highlighting brand identity  
- “Launching Soon” announcement section  
- Fully responsive design (mobile, tablet, desktop)  
- Built with modern frontend tools for performance and scalability  

---

## 🛠 Tech Stack

- **React** – Component-based UI development  
- **Vite** – Fast build tool and development server  
- **Tailwind CSS** – Utility-first styling for clean and consistent design  

---

## 📸 Preview

*(Add a screenshot or live link here if available)*

---

## 🚀 Getting Started

Follow these steps to run the project locally.

### Prerequisites

Make sure you have the following installed:

- [Node.js](https://nodejs.org/) (v18 or above recommended)
- npm (comes with Node.js)

---

## 📦 Installation

1. **Clone the repository**
   ```sh
   git clone https://github.com/Chauhanaditya12/Chai-culture--coming-soon-landing-page.git


---

## Visitor IP intelligence

The landing page records a visit automatically, once per browser, and shows a short notice in the footer. Visitors are not asked for consent. Browsers that previously declined are not recorded. The API still requires `consent: true` in the request, which the frontend sends automatically.

Collected fields can include public IP, user-agent, country, region, city, ISP, organization, ASN, timezone, approximate coordinates, and IP-based VPN/proxy/Tor/hosting indicators. Accuracy and availability depend on the IP intelligence provider. This does not collect IMEI or phone numbers.

### Vercel setup

1. Create a MongoDB Atlas database and allow Vercel's connection access in Atlas network settings (for a production setup, use appropriate network restrictions where possible).
2. In Vercel → Project → Settings → Environment Variables, add:
   - `MONGODB_URI`: your MongoDB Atlas connection string.
   - `ANALYTICS_ADMIN_TOKEN`: a long random secret. Keep it private.
3. Redeploy the project.
4. Open `/analytics-admin.html`, enter the admin token, and select **Load reports**.

The API is implemented as a Vercel serverless function at `/api/visitor-analytics`. It supports POST (save a visit) and GET (admin-only report retrieval). The admin API uses bearer-token authentication.

### Local development

Install dependencies and run the Vite frontend:
```bash
npm install
npm run dev
```
The analytics API requires a Vercel-compatible local runtime and the environment variables above. For local serverless testing, use the Vercel CLI (`vercel dev`) after configuring `.env.local`.

### Privacy and deployment notes

- Configure a privacy notice and data retention/deletion process appropriate to your jurisdiction.
- Keep the admin token and database credentials out of source control.
- Use HTTPS in production.
- IP geolocation is approximate; VPNs, proxies, carrier NAT and shared networks can affect results.
- Check whether your jurisdiction requires consent before collecting this data. Do not use it to covertly identify or track individuals.
