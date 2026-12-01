
# Jassowala Dham Temple Website

A full-stack web application for the **Mahakali Shiv Shakti Sidh Peth Jassowala Dham** temple. Devotees can book Pujas online, view Live Darshan, perform Kundali calculations, read spiritual teachings, and buy temple products.

---

## 🛠️ Technology Stack
- **Frontend:** React.js, React Router, Tailwind CSS, Framer Motion, Axios.
- **Backend:** FastAPI (Python), Uvicorn.
- **Database:** MongoDB Atlas (Async Motor client).
- **Payment Gateway:** Razorpay.
- **Email Service:** Resend API.

---

## 🔒 Security Hardening Architecture (New)
The website has been secured against common vulnerabilities:
1. **JWT Authentication:** Implemented secure token-based sessions (`python-jose`) for both Devotees and Administrators, replacing client-side authentication.
2. **Endpoint Protection:** Stricter role-based guards block unauthorized access to all CRUD and administrative data APIs.
3. **CORS & CSP headers:** Configured strict Content Security Policy (CSP) headers to prevent XSS (Cross-Site Scripting) and origin-restriction settings.
4. **Brute-Force Rate Limiting:** Implemented `slowapi` rate limits on critical submission endpoints (Login, Signup, Contacts).
5. **Client-Side Cooldown Lockout:** The admin login form locks inputs and buttons for 30s/60s on repeated failed attempts to stop brute force guess attacks.
6. **Price & Transaction Verification:** The server performs independent database lookups for Pujas and Shop checkouts to prevent client-side price tampering.

---

## 🚀 Getting Started

### 1. Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Activate the virtual environment:
   - **Windows:** `venv\Scripts\activate`
   - **macOS/Linux:** `source venv/bin/activate`
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Run the Uvicorn server:
   ```bash
   uvicorn server:app --host 127.0.0.1 --port 8001 --reload
   ```

### 2. Frontend Setup
1. Navigate to the frontend directory:
   ```bash
   cd ../frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm start
   ```
   Open [http://localhost:3000](http://localhost:3000) to view the site.

---

## 📂 Project Structure
* `frontend/` - React frontend application.
  * `src/pages/` - Pages (Home, AdminDashboard, Gallery, LiveDarshan, Teachings, Shop, etc.).
  * `src/utils/api.js` - API communication endpoints and Axios configuration.
* `backend/` - FastAPI backend application.
  * `server.py` - Core routes, database models, database seeding, security dependencies, and mail configurations.
* `Client-Feedback.md` - History of revisions requested by the client.
* `Teachings-Drafts.md` - Copy drafts for the teachings pages.

