# 🧠 WelloraAI

**Confidential Mental Wellness Support Platform for Youth**

An AI-driven, confidential mental wellness platform built specifically for students and young people. Combines advanced Natural Language Processing, real-time sentiment analysis, and voice-enabled interaction to create a safe digital space for emotional support.

![WelloraAI](images/indeximg.jpeg)

## ✨ Features

- 💬 **AI Chat Support** - 24/7 confidential chatbot with multilingual support
- 📊 **Mood Tracker** - Daily mood logging with visualization
- 📅 **Study Planner** - Task management with Pomodoro timer
- 🎤 **Voice Enabled** - Speech-to-text for hands-free interaction
- 🔒 **100% Private** - End-to-end confidential conversations
- 🌍 **Multi-Lingual** - English and Hindi support
- 🆘 **Emergency Support** - Quick access to crisis helplines
- 📈 **Progress Tracking** - Emotional wellness analytics

## 🚀 Quick Start

### Local Development

1. **Clone the repository**
```bash
git clone https://github.com/YOUR_USERNAME/wellora-ai.git
cd wellora-ai
```

2. **Install dependencies**
```bash
npm install
```

3. **Set up environment variables**
```bash
cp .env.example .env
```

4. **Start development server**
```bash
npm run dev:full
```

5. **Open in browser**
```
http://localhost:3001
```

## 📦 Available Scripts

| Command | Description |
|---------|-------------|
| `npm start` | Production server (port 3000) |
| `npm run dev` | Development with nodemon |
| `npm run dev:full` | Full stack with live reload ⭐ |
| `npm run browser-sync` | Frontend live reload only |

## 🌐 Deployment

### Deploy to Vercel

1. **Push to GitHub**
```bash
git init
git add .
git commit -m "Initial commit"
git push -u origin main
```

2. **Import to Vercel**
- Go to [vercel.com](https://vercel.com)
- Click "New Project"
- Import your GitHub repository
- Click "Deploy"

3. **Configure Environment Variables** (Optional)
```env
DB_TYPE=sqlite
NODE_ENV=production
```

For detailed deployment instructions, see [VERCEL_DEPLOYMENT.md](VERCEL_DEPLOYMENT.md)

## 🛠️ Tech Stack

### Frontend
- HTML5, CSS3, JavaScript (ES6+)
- Custom animations and transitions
- Responsive design (mobile-first)
- Web Speech API for voice input

### Backend
- Node.js + Express
- SQLite (local) / MySQL (cloud)
- sql.js for Vercel serverless
- bcrypt for password hashing

### AI Integration
- Pollinations.ai for conversational AI
- Real-time sentiment analysis
- Emotion detection and tracking

## 📁 Project Structure

```
AI POWERED Main/AI POWERED/
├── api/
│   └── index.js          # Serverless API function
├── images/               # Static assets
├── index.html            # Home page
├── chatbot.html          # AI Chat interface
├── studyplanner.html     # Study planner
├── auth.html             # Authentication
├── *.css                 # Stylesheets
├── *.js                  # Client-side scripts
├── server.js             # Local development server
├── db-config.js          # Database configuration
├── vercel.json           # Vercel configuration
└── package.json          # Dependencies

```

## 🔒 Security Features

- ✅ Password hashing with bcrypt
- ✅ SQL injection prevention (parameterized queries)
- ✅ CORS configuration
- ✅ Input validation
- ✅ Confidential data handling
- ✅ No personal data sharing without consent

## 🌟 Key Highlights

### Mental Health Support
- Empathetic AI responses
- Crisis detection and intervention
- Coping strategy suggestions
- Emergency helpline integration

### User Experience
- Clean, calming interface
- Smooth animations
- Custom cursor effects
- Dark/light mode support

### Privacy First
- No data tracking
- Anonymous usage option
- Local data storage
- Secure authentication

## 📊 Database Schema

### Users
- User profiles and authentication
- Parent/guardian contact info
- Login history

### Chat System
- Chat sessions and history
- Emotion logging
- Session summaries
- Strike level tracking

### Study Planner
- Study tasks and schedules
- Pomodoro sessions
- Progress tracking

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Emergency Resources

If you or someone you know is in crisis:

- **National Emergency**: 112
- **Student Helpline**: 1800-599-0019 (24/7)
- **iCall**: 9152987821 (Mon-Sat, 8am-10pm)

## 👥 Authors

- **Your Name** - Initial work

## 🙏 Acknowledgments

- Pollinations.ai for AI integration
- All contributors and supporters
- Mental health professionals who provided guidance

## 📞 Support

For support, email support@WelloraAI.com or open an issue on GitHub.

---

**Made with ❤️ for mental wellness**

© 2026 WelloraAI — Confidential Mental Wellness Support Platform
