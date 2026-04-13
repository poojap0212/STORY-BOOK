# 📖 StoryBook — AI-Powered Storytelling App

> Where every story begins... 🌟

StoryBook is a full-stack AI storytelling platform that lets users create personalized, age-appropriate stories using Gemini AI — with voice or text input — and listen to them read aloud.

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite + React Router |
| Backend | Python FastAPI |
| Database | PostgreSQL + SQLAlchemy |
| AI | Google Gemini 1.5 Flash |
| Auth | JWT + BCrypt |
| Email | SMTP (Gmail) with HTML templates |

---

## 📁 Project Structure

```
StoryNarattor/
├── backend/
│   ├── app/
│   │   ├── main.py           # FastAPI app entry
│   │   ├── database.py       # SQLAlchemy config
│   │   ├── models.py         # DB models
│   │   ├── schemas.py        # Pydantic schemas
│   │   ├── auth.py           # JWT utilities
│   │   ├── routers/
│   │   │   ├── auth.py       # Auth endpoints
│   │   │   └── stories.py    # Story endpoints
│   │   └── services/
│   │       ├── gemini_service.py  # Gemini AI
│   │       └── email_service.py  # SMTP emails
│   ├── requirements.txt
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── api/client.js     # Axios API client
    │   ├── context/          # Auth context
    │   ├── pages/            # All page components
    │   ├── components/       # Shared components
    │   ├── App.jsx           # Router setup
    │   └── index.css         # Global styles
    ├── index.html
    └── vite.config.js
```

---

## 🚀 Getting Started

### Prerequisites
- Python 3.10+
- Node.js 18+
- PostgreSQL
- Google Gemini API key
- Gmail App Password (for SMTP)

---

### Backend Setup

```bash
cd backend

# Create and activate virtual environment
python -m venv venv
venv\Scripts\activate  # Windows
# source venv/bin/activate  # Mac/Linux

# Install dependencies
pip install -r requirements.txt

# Configure environment
copy .env.example .env
# Edit .env with your values

# Start the server
uvicorn app.main:app --reload --port 8000
```

API docs available at: http://localhost:8000/api/docs

---

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start dev server
npm run dev
```

Frontend runs at: http://localhost:5173

---

## 🔑 Environment Variables

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | PostgreSQL connection string |
| `SECRET_KEY` | JWT secret key |
| `GEMINI_API_KEY` | Google Gemini API key |
| `SMTP_HOST` | SMTP server (smtp.gmail.com) |
| `SMTP_PORT` | SMTP port (587) |
| `SMTP_USER` | Your Gmail address |
| `SMTP_PASS` | Gmail App Password |

### Getting Gmail App Password
1. Enable 2FA on your Google account
2. Go to [Google App Passwords](https://myaccount.google.com/apppasswords)
3. Create a new app password for "Mail"
4. Use generated 16-char password as `SMTP_PASS`

---

## ✨ Features

| Feature | Details |
|---------|---------|
| 🔐 Auth | Register, Login, JWT sessions |
| ✉️ Email OTP | Verify email & forgot password via SMTP |
| 🎙️ Voice Input | Browser Web Speech API |
| ✏️ Text Input | Manual prompt input |
| 🤖 AI Generation | Gemini-powered age-appropriate stories |
| 📚 Library | All stories saved, browseable |
| 🎧 TTS Playback | Web Speech Synthesis with speed control |
| 🗑️ Delete Stories | Full CRUD for story management |
| 📱 Responsive | Mobile-friendly design |

---

## 🎨 Design

- Dark cosmic theme with purple/pink/gold gradients
- Floating animated orbs background
- Glassmorphism cards
- Smooth micro-animations
- Google Fonts: Nunito + Playfair Display
- Age-group color coding: 🟢 Child · 🔵 Teen · 🟣 Adult
