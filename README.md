Markdown
# 🇫🇷 MFS Queue Manager (Maison France Services)

An open-source web application designed to streamline visitor flow in public service centers (Maison France Services) during walk-in hours.

## 🎯 The Problem
During peak hours, managing a waiting room verbally presents several challenges:
- **Privacy Issues**: Agents often have to call visitors by the reason for their visit, which compromises confidentiality.
- **Tensions**: Risk of confusion over whose turn it is or people skipping the line.
- **Atmosphere**: Increased stress for both staff and citizens.

## ✨ The Solution
A lightweight web tool that allows for:
- **Anonymization**: Assigning unique tickets (e.g., MFS-1, MFS-2).
- **Public Information**: A dedicated "Screen View" displays the last ticket called with a sound alert.
- **Easy Management**: An intuitive "Agent View" to call, skip, or remove visitors in real-time.
- **Auto-Reset**: Automatic clearing of the queue every morning to ensure a fresh start and data privacy.

## 🛠 Technical Setup

### 1. Prerequisites
- Node.js installed.
- A server API (like JSON-Server) running on port 3001.

### 2. Configuration
Clone the repository, then create a `.env` file in the root directory:
```env
VITE_SERVER_URL=http://YOUR_LOCAL_IP:3001/api/queues
3. Launch
Bash
npm install
npm run dev
🤖 AI Contribution & Transparency
This project was developed by a Digital Advisor (Conseiller Numérique) with the assistance of AI (Gemini/LLM). This collaboration allowed for rapid prototyping and the implementation of robust features while focusing on the specific needs of public service administration.

🔒 Privacy & GDPR
Designed with privacy in mind, this tool does not store any personal identification data (PII). It only tracks ticket numbers and service categories.

Developed with passion to facilitate access to public rights for all. 🚀