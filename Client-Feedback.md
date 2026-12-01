# Client Feedback & Revision History

Use this document to track requests made by the client and their implementation status.

## 🟢 Completed Revisions

### 1. Gallery Photo Updates
- **Request:** Replace generic placeholder images in the gallery with real photos of the Jassowala Dham temple.
- **Source:** Assets retrieved from Google Maps listing and YouTube video frames.
- **Result:** Updated all 8 gallery assets with high-resolution, real-life photos of the temple.

### 2. Website Security & Hardening
- **Request:** Make the website secure and hack-proof.
- **Result:**
  - Implemented JWT authentication (login/signup session tokens).
  - Protected all admin/write endpoints with role-based checks.
  - Hardened CORS origins and injected strict security response headers (CSP, HSTS).
  - Sanitized exceptions to prevent traceback/debug leakage.

### 3. Password Lockout System
- **Request:** Stop attempts to spam guess the password in the admin panel.
- **Result:** Added local failed attempts tracker (3 attempts lock out for 30 seconds) and server-rate limiter hook (locked out for 60 seconds) with a visual countdown timer on the screen.

### 4. Code Syncing & Repository Setup
- **Request:** Sync changes to the live hosted site after changing the GitHub username.
- **Result:** Updated git remote settings to point to `adrshhcodesforfun` and pushed code updates successfully.

---

## 🟡 Pending / Future Revisions
*Add new client requests here by editing this note in Obsidian.*
- [ ] 
- [ ] 

