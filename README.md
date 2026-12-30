# SecureVault 🔐

**A modern full-stack cybersecurity platform combining password security, protected asset management, website DNS security checks, and AI-powered cybersecurity assistance.**

SecureVault is a cybersecurity-focused web application built with React and Supabase. It provides a centralized dashboard with practical security utilities, AI assistance, and user-specific data protection.

## 📸 Application Screenshots

### Landing Page
![SecureVault Landing Page](screenshots/1.png)

### Dashboard
![SecureVault Dashboard](screenshots/2.png)

### Security Tools

**Password Strength Checker**

![Password Strength Checker](screenshots/3.1.png)

**Password Generator**

![Password Generator](screenshots/3.2.png)

**Website Security Checker**

![Website Security Checker](screenshots/3.3.png)

### AI Security Assistant
![SecureVault AI Assistant](screenshots/4.png)

## ✨ Features

### 🔑 Authentication and Account Security
- User registration and login.
- Email verification.
- Forgot-password and password-reset functionality.
- Protected dashboard routes.
- Persistent authentication sessions.
- Login and logout activity tracking.

### 📊 Security Dashboard
- Modern, responsive dashboard.
- Protected asset management.
- Add, edit, and delete saved assets.
- Account information and settings.
- Security activity history.

### 🔒 Password Security Tools
- Password strength checker using local analysis.
- Secure password generator powered by the Web Crypto API.
- Configurable password length.
- Customizable character sets.
- Password visibility and clipboard controls.

### 🌐 Website Security Checker
- Public HTTPS website URL validation.
- DNS record checks using Cloudflare DNS over HTTPS.
- A and AAAA record lookups.
- CAA and TXT record checks.
- SPF and DMARC observations.
- Scan results and security findings.
- Per-user scan rate limiting.

*Note: This tool performs DNS-based security checks. It is not a complete vulnerability scanner or penetration-testing solution.*

### 🤖 AI Security Assistant
- AI-powered cybersecurity guidance using Google Gemini.
- Explanations of DNS, SPF, DKIM, and DMARC.
- Website security and secure coding assistance.
- Markdown-formatted responses.
- Copyable code blocks.
- Persistent conversation history.
- Conversation search, rename, and delete functionality.

### 🎨 User Interface
- Modern dark cybersecurity theme.
- Responsive desktop, tablet, and mobile layouts.
- Animated landing page.
- Smooth interactions and transitions.
- React Bits components and GSAP animations.

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React, JavaScript, Vite |
| Styling | CSS |
| Routing | React Router |
| Backend | Supabase |
| Database | PostgreSQL |
| Authentication | Supabase Auth |
| Server-side logic | Supabase Edge Functions |
| AI Integration | Google Gemini |
| DNS Services | Cloudflare DNS over HTTPS |
| Animations | GSAP, React Bits |
| Markdown | React Markdown, remark-gfm |
| Password Generation | Web Crypto API |
| Linting | Oxlint |

## 📁 Project Structure

```text
SecureVault/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── ai-assistant/
│   │   ├── component/
│   │   ├── dashboard/
│   │   ├── lib/
│   │   ├── pages/
│   │   ├── security/
│   │   ├── website-security/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── AppRoutes.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── supabase/
│   ├── functions/
│   │   ├── ai-security-assistant/
│   │   └── website-security-scan/
│   ├── migrations/
│   ├── config.toml
│   └── README.md
│
├── .gitignore
├── package.json
└── README.md
```

## 🚀 Getting Started

### Prerequisites

- Node.js (20.19+ or 22.12+ recommended).
- npm.
- A Supabase project.
- A Google Gemini API key.

### 1. Clone the repository

```bash
git clone https://github.com/Bhoomikesh/SecureVault.git
cd SecureVault
```

### 2. Install dependencies

```bash
cd frontend
npm install
```

### 3. Configure environment variables

Create a `.env.local` file inside the `frontend` directory.

Add your Supabase project configuration:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
```

Replace the placeholders with your own Supabase project values.

**Important:** Never commit `.env.local`, Gemini API keys, or Supabase service-role keys. The Gemini API key must remain on the backend.

### 4. Configure Supabase

Create a Supabase project and configure:

- Supabase Authentication.
- PostgreSQL database tables.
- Row Level Security (RLS) policies.
- Required database permissions.
- Supabase Edge Functions.

The repository currently includes the migration for AI conversation persistence:

`supabase/migrations/20261222154500_create_ai_conversations.sql`

The other database tables and some RLS configuration were initially configured separately in the hosted Supabase project. They are not yet fully represented as local migrations. A fresh Supabase project therefore requires additional database setup.

### 5. Configure backend secrets

Add the following secret through the Supabase Dashboard:

```text
GEMINI_API_KEY
```

Use your own Google Gemini API key.

Do not expose this key in frontend code or frontend environment variables.

### 6. Link your Supabase project

From the project root:

```bash
npx supabase login
npx supabase link --project-ref YOUR_PROJECT_REF
```

Replace `YOUR_PROJECT_REF` with your Supabase project reference.

### 7. Deploy Edge Functions

Deploy the website security checker:

```bash
npx supabase functions deploy website-security-scan
```

Deploy the AI security assistant:

```bash
npx supabase functions deploy ai-security-assistant
```

Ensure the database schema, RLS policies, authentication configuration, and required backend secrets are configured before using the application.

### 8. Run the application

From the `frontend` directory:

```bash
npm run dev
```

Open the development URL displayed in the terminal, usually:

```text
http://localhost:5173/
```

## 📜 Available Scripts

Run these commands from the `frontend` directory.

| Command | Description |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Build the production application |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run Oxlint |

## 🛡️ Security Implementation

SecureVault incorporates several security-oriented practices:

- Supabase authentication and session management.
- Row Level Security for user-owned database records.
- Ownership-based database access policies.
- Backend Edge Functions for server-side operations.
- Public HTTPS URL validation for website scans.
- Per-user scan rate limiting.
- Cryptographically secure password generation using Web Crypto.
- Backend-only storage of the Gemini API key.
- Environment-variable separation for frontend configuration and backend secrets.

## 🧪 Testing and Verification

The following areas have been manually tested during development:

- Authentication and protected routes.
- Session persistence and logout.
- User data isolation through RLS.
- Protected asset management.
- Website DNS security checks.
- URL validation and scan rate limiting.
- AI assistant responses and conversation persistence.
- Conversation search and management.
- Responsive layouts.
- Production build.

## 🔮 Future Improvements

- Expanded website security assessments.
- Exportable security scan reports.
- More detailed security analytics.
- Additional automated tests.
- Complete database migration coverage.
- Additional monitoring and security features.

## 👨‍💻 Author

**Bhoomikesh Ukey**

GitHub: [@Bhoomikesh](https://github.com/Bhoomikesh)

Repository: [SecureVault](https://github.com/Bhoomikesh/SecureVault)

---

**Disclaimer:** SecureVault is an educational and portfolio project. Its security utilities provide limited assessments and informational guidance. They do not replace professional cybersecurity audits, penetration testing, or incident response services.
