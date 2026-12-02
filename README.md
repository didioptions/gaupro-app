
# GauPro - South Africa's #1 Service Marketplace

GauPro is built with Next.js, Tailwind CSS, and Firebase. It is optimized for deployment on **Firebase App Hosting** or **Vercel**.

## 🚀 WhatsApp Job Alerts (NEW)
Gaupro now supports WhatsApp notifications about matching approved job opportunities for verified professionals.
*   **Public Landing Page**: [/whatsapp-job-alerts](https://www.gaupro.co.za/whatsapp-job-alerts)
*   **Activation**: Pros must explicitly opt-in via their profile settings.
*   **Admin Management**: Access the outreach queue at `/pro/admin/whatsapp-notifications`.
*   **Outreach Model**: Currently utilizes a **Manual Admin Queue**. This ensures high quality and zero automated spam while keeping platform costs at R0.

### 📊 Outreach Status Definitions
Since Gaupro uses a manual outreach model via `wa.me` links, please note the following regarding the status queue:
*   **Opened**: Indicates an administrator has clicked the "Send WhatsApp" button, opening the conversation with the professional.
*   **Sent**: Indicates an administrator has manually confirmed the message was dispatched by clicking "Confirm Sent".
*   **Delivered / Read**: These receipts are **not available** in this integration. Real-time delivery tracking is a feature of the paid WhatsApp Business API, which is currently bypassed to minimize operating overhead.

## 🛠️ Deployment Checklist

### 1. Upgrade to the Blaze Plan
Firebase App Hosting requires the **Blaze (Pay-as-you-go) Plan** to enable Cloud Run resources. 
1. Go to the [Firebase Console](https://console.firebase.google.com/).
2. Click **Upgrade** at the bottom left.
3. Select **Blaze Plan**. 

**Cost Note:** Google Cloud Run has a 2-million-request free tier. For GauPro, your monthly hosting cost will be **R0** until you reach high traffic levels.

### 2. Connect Your HostAfrica Domain
1. In the Firebase Console, navigate to **Build > App Hosting**.
2. Select your active backend and click the **Settings** tab.
3. Find **Custom Domains** and click **Add Domain**.
4. Log in to your [HostAfrica account](https://my.hostafrica.co.za/) and add the **A Records** and **TXT Record** provided by Firebase.

### 3. Vercel / Environment
- **Node.js Runtime**: Ensure the project is set to Node.js 24.x in `package.json`.

### 4. Favicon & Logo for Google Search
To ensure your logo appears in Google Search results:
1. Create a square logo image, ideally **512x512 pixels**.
2. Save it as `icon.png` and place it in the `public/` folder.
3. Google will automatically discover this and display it next to your URL in search results (this can take a few days for Google to crawl).

### 5. Estimated Monthly Costs (ZAR)
| Traffic | Cost Estimate |
| :--- | :--- |
| 100 - 1,000 visitors | R0.00 |
| 5,000 visitors | R0.00 - R20.00 |
| 10,000 visitors | R10.00 - R60.00 |

## 🛠️ Project Management

- **Admin Hub**: Access at `/pro/admin` (Requires `role: "admin"` in your user document).
- **Marketplace Seeding**: Go to `/pro/admin/seed-pros` to deploy real business inventory.
- **Service Requests**: Handled via dual-write collections `/leads_public` (metadata) and `/leads_private` (PII) for maximum security and SEO.
- **WhatsApp Outreach**: Manage notifications about matching approved job opportunities at `/pro/admin/whatsapp-notifications`.

---
© 2025 Gaupro. All rights reserved.
