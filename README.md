# AI-Powered Smart Emergency Response & Coordination System

A full-stack, AI-powered emergency reporting and coordination system designed for the "Rapid Crisis Response" hackathon theme. This platform enables guests and staff in hospitality environments to instantly report emergencies, receive AI-generated safety instructions, and alert staff and nearby emergency services in real time.

## 🚀 The Problem & Solution

**Problem:** In emergencies like fires, medical crises, or security threats at hotels or resorts, communication is fragmented. Delayed alerts and lack of immediate safety guidance can cost lives.

**Solution:** A real-time web application that uses NLP to instantly classify emergency reports, prioritize them, and provide context-aware safety instructions. Simultaneously, it pushes live updates to a centralized Staff Dashboard for rapid coordination.

## ✨ Core Features
- **AI Classification Engine:** Rule-based NLP instantly categorizes emergencies (Fire, Medical, Security) and assigns urgency levels (High, Medium, Low).
- **Real-Time Response Panel:** Instantly provides users with context-aware safety instructions and suggested actions.
- **Location Awareness:** Displays simulated nearest critical services (Hospitals, Fire Stations, Police).
- **Live Staff Dashboard:** Centralized monitoring of all ongoing incidents with live updates.
- **Modern UI/UX:** Clean, intuitive, responsive design crafted with TailwindCSS for maximum visual impact.

## 🧰 Tech Stack
- **Frontend:** React.js, Vite, TailwindCSS, Lucide Icons, Axios
- **Backend:** Python, Flask, Flask-CORS
- **AI/NLP Engine:** Custom Python rule/regex heuristic engine for zero-latency, high-reliability classification

## 🛠️ How to Run Locally

### 1. Start the Backend API
Navigate to the `backend` directory, install requirements, and start the Flask server:
```bash
cd backend
pip install -r requirements.txt
python app.py
```
*The API will run on http://localhost:5000*

### 2. Start the Frontend
In a new terminal, navigate to the `frontend` directory, install dependencies, and start the Vite dev server:
```bash
cd frontend
npm install
npm run dev
```
*The app will run on http://localhost:5173*

## 🎥 Demo Flow
1. Open the app as a "Guest".
2. Enter an emergency, e.g.: *"There is a huge fire in the kitchen on the 2nd floor!"*
3. Click "Send Emergency Alert".
4. Watch the AI instantly classify it as a **High Priority Fire** emergency, showing instructions to evacuate and locating the nearest Fire Station.
5. Switch to the **Staff Dashboard** view to see the live incident pop up on the monitoring screen.

## 📦 Deployment Instructions
- **Frontend (Vercel/Netlify):** Connect the GitHub repository, set the build command to `npm run build`, and publish the `dist` folder. Make sure to update the `API_URL` in `App.jsx` to the live backend URL.
- **Backend (Render/Heroku):** Deploy the `backend/` folder as a Python Web Service. Ensure a `gunicorn` start command is used (e.g., `gunicorn app:app`).
