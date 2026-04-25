# Mail Assistant - Email Template Generator & Sender

A web application to create HTML email templates with a drag-drop editor, AI-powered content generation, and campaign management.

## Features

- **Drag-and-Drop Template Editor** - Build email templates with blocks (heading, text, image, button, divider, footer)
- **AI Content Generation** - Generate email content using local LLM (Ollama)
- **Client Management** - Add and manage client email lists
- **Campaign Management** - Create and send email campaigns
- **Gmail SMTP** - Send emails via your Gmail account

## Quick Start

### 1. Backend Setup

```bash
cd backend

# Create virtual environment (optional but recommended)
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Copy and configure environment variables
copy .env.example .env
```

Edit `.env` with your settings:
- `SECRET_KEY` - Any random string
- `SMTP_USER` - Your Gmail address
- `SMTP_PASSWORD` - **App Password** (not your regular password)
  - Go to Google Account → Security → 2-Step Verification → App Passwords

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

### 3. Run the App

**Backend** (terminal 1):
```bash
cd backend
python app.py
```

**Frontend** (terminal 2):
```bash
cd frontend
npm run dev
```

Open http://localhost:5173 in your browser.

### 4. Setup Local LLM (Optional)

For AI content generation, install and run [Ollama](https://ollama.ai/):

```bash
# Install Ollama, then run:
ollama serve
ollama pull llama2  # or another model
```

## Usage

1. **Register** a new account
2. **Add Clients** - Go to Clients tab, add email addresses
3. **Create Template** - Go to Templates, click "+ New Template", use drag-drop or AI
4. **Create Campaign** - Go to Campaigns, select template and subject
5. **Send** - Click "Send" to deliver to all clients

## Project Structure

```
mail-assistant/
├── backend/
│   ├── app.py          # Flask backend (API, models, SMTP, LLM)
│   ├── requirements.txt
│   └── .env.example    # Configuration template
└── frontend/
    ├── src/
    │   ├── App.jsx     # Main React app
    │   ├── App.css     # Styles
    │   └── api.js      # API client
    └── vite.config.js
```

## Troubleshooting

**SMTP Authentication Failed**
- Make sure you're using an **App Password**, not your regular Gmail password
- Enable 2-Factor Authentication on your Google account first

**LLM Not Working**
- Ensure Ollama is running: `ollama serve`
- Check the model is installed: `ollama list`

**CORS Errors**
- The Vite proxy is configured to forward `/api` requests to port 5000
- Ensure both backend (port 5000) and frontend (port 5173) are running
