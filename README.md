# 💬 ChatterBox — Real-Time Chat Application

A full-stack real-time chat application built with **React**, **Node.js**, **Socket.IO**, and **MongoDB**. Features private messaging, group chats, file sharing, emoji picker, dark mode, desktop notifications, and more.

![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue?logo=typescript)
![React](https://img.shields.io/badge/React-18.2-61dafb?logo=react)
![Node.js](https://img.shields.io/badge/Node.js-20-339933?logo=node.js)
![Socket.IO](https://img.shields.io/badge/Socket.IO-4.7-010101?logo=socket.io)
![MongoDB](https://img.shields.io/badge/MongoDB-7-47A248?logo=mongodb)
![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?logo=docker)
![License](https://img.shields.io/badge/license-MIT-blue.svg)

---

## ✨ Features

### Core Messaging
- **Real-time messaging** — Instant message delivery via Socket.IO
- **Private conversations** — One-on-one direct messaging
- **Group chats** — Create groups with admin/moderator/member roles
- **Message operations** — Edit, delete (soft), and reply to messages
- **Read receipts** — See when messages are delivered and read
- **Typing indicators** — Live "user is typing..." feedback
- **Online presence** — Real-time online/offline status tracking

### File Sharing
- **Image sharing** — Send images with in-chat preview
- **File attachments** — Share documents, videos, audio (up to 10MB)
- **Cloud storage** — Files stored on Cloudinary CDN

### User Experience
- **Dark/Light mode** — System-aware theme with manual toggle
- **Emoji picker** — Full emoji-mart integration with search and categories
- **Link detection** — Clickable URLs auto-detected in messages
- **Desktop notifications** — Browser notification support with sound alerts
- **Message search** — Search within conversation history
- **Profile editing** — Update username, bio, and profile picture
- **Responsive design** — Mobile-first layout with sidebar overlay

### Security
- **JWT authentication** — Access + refresh token rotation (15m / 7d)
- **Password hashing** — bcrypt with 12 salt rounds
- **Rate limiting** — API abuse protection (100 req/15min)
- **Input validation** — express-validator on all endpoints
- **Helmet + CORS** — Security headers and cross-origin protection
- **XSS protection** — Sanitized inputs

---

## 🛠 Tech Stack

### Frontend
| Technology | Purpose |
|-----------|---------|
| React 18 | UI library |
| TypeScript 5 | Type safety |
| Tailwind CSS 3 | Styling |
| Socket.IO Client | Real-time communication |
| Axios | HTTP client with interceptors |
| React Router 6 | Client-side routing |
| Framer Motion | Animations |
| emoji-mart | Emoji picker |
| react-hot-toast | Toast notifications |
| date-fns | Date formatting |
| react-dropzone | File upload |
| linkify-react | URL detection |

### Backend
| Technology | Purpose |
|-----------|---------|
| Node.js 20 | Runtime |
| Express.js 4 | HTTP framework |
| TypeScript 5 | Type safety |
| Socket.IO 4 | WebSocket server |
| MongoDB + Mongoose 8 | Database + ODM |
| JWT (jsonwebtoken) | Authentication |
| Cloudinary + Multer | File storage CDN |
| Jest + Supertest | Testing (27 tests) |

### DevOps
| Technology | Purpose |
|-----------|---------|
| Docker + Docker Compose | Containerization |
| GitHub Actions | CI/CD pipeline |
| Nginx | Static serving + reverse proxy |

---

## 🏗 Architecture

```
┌───────────────────────────────────────────────────────────────┐
│                          Client                               │
│  ┌─────────────────────────────────────────────────────────┐  │
│  │  React 18 + TypeScript + Tailwind CSS                   │  │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌───────────┐  │  │
│  │  │   Auth   │ │   Chat   │ │  Socket  │ │   Theme   │  │  │
│  │  │ Context  │ │ Context  │ │ Context  │ │  Context  │  │  │
│  │  └────┬─────┘ └────┬─────┘ └────┬─────┘ └───────────┘  │  │
│  │       └─────────────┼───────────┘                       │  │
│  │             Custom Hooks (useAuth, useChat, useSocket)   │  │
│  └──────────────────────┬──────────────────────────────────┘  │
│                 Axios + Socket.IO Client                      │
└─────────────────────────┬─────────────────────────────────────┘
                          │  HTTPS / WSS
┌─────────────────────────┼─────────────────────────────────────┐
│                       Server                                  │
│  ┌──────────────────────┼──────────────────────────────────┐  │
│  │  Express.js + Socket.IO                                 │  │
│  │  ┌────────┐ ┌────────┐ ┌──────────┐ ┌───────────────┐  │  │
│  │  │  Auth  │ │  REST  │ │  Socket  │ │    Upload     │  │  │
│  │  │ Routes │ │  APIs  │ │ Handlers │ │ (Multer+CDN)  │  │  │
│  │  └───┬────┘ └───┬────┘ └────┬─────┘ └───────┬───────┘  │  │
│  │      └──────────┼──────────┘              │            │  │
│  │        Mongoose Models (ODM)              │            │  │
│  └─────────────────┼────────────────────────┼────────────┘  │
│           ┌────────┴────────┐    ┌──────────┴──────────┐    │
│           │   MongoDB 7     │    │   Cloudinary CDN    │    │
│           └─────────────────┘    └─────────────────────┘    │
└───────────────────────────────────────────────────────────────┘
```

---

## 📁 Project Structure

```
Chat_Application/
├── backend/
│   ├── src/
│   │   ├── config/         # DB, Cloudinary, Multer, Socket config
│   │   ├── controllers/    # Route handlers (auth, user, conversation, message, group, upload)
│   │   ├── middleware/      # Auth, error handler, validation, rate limiter
│   │   ├── models/          # Mongoose schemas (User, Message, Conversation, Group)
│   │   ├── routes/          # Express route definitions
│   │   ├── services/        # Business logic (auth service)
│   │   ├── socket/          # Socket.IO handlers (message, typing)
│   │   ├── validators/      # Request validation schemas
│   │   ├── types/           # TypeScript type definitions
│   │   └── app.ts           # Express app entry point
│   ├── tests/
│   │   ├── models/          # Model unit tests (user, message)
│   │   ├── api/             # API integration tests (auth, messaging)
│   │   └── setup.ts         # Test DB setup (MongoMemoryServer)
│   ├── Dockerfile
│   ├── jest.config.js
│   ├── tsconfig.json
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── api/             # Axios instance with interceptors + token refresh
│   │   ├── components/
│   │   │   ├── chat/        # ChatWindow, MessageBubble, MessageInput, EmojiPicker, MessageSearch
│   │   │   ├── common/      # Avatar, Loading, Modal, FileUpload, LinkifiedText, ProtectedRoute
│   │   │   ├── groups/      # CreateGroupModal
│   │   │   ├── layout/      # MainLayout (responsive), Sidebar
│   │   │   └── user/        # UserSearch
│   │   ├── contexts/        # Auth, Chat, Socket, Theme providers (useReducer)
│   │   ├── hooks/           # useAuth, useChat, useSocket, useTheme
│   │   ├── pages/           # Login, Register, Chat, Settings (with profile edit)
│   │   ├── types/           # TypeScript interfaces (User, Message, Conversation, etc.)
│   │   └── utils/           # Helpers, constants, notifications
│   ├── Dockerfile
│   ├── nginx.conf           # Production Nginx config with proxy
│   ├── tailwind.config.js
│   ├── tsconfig.json
│   └── package.json
│
├── docker-compose.yml       # MongoDB + Backend + Frontend (Nginx)
├── .github/workflows/ci.yml # CI/CD pipeline
├── API_DOCS.md              # Complete API documentation
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** >= 18
- **npm** >= 9
- **MongoDB** >= 6 (local or [MongoDB Atlas](https://www.mongodb.com/atlas) free tier)
- **Cloudinary** account — [sign up free](https://cloudinary.com/) (optional, for file uploads)

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/ChatterBox.git
cd Chat_Application
```

### 2. Backend Setup

```bash
cd backend
cp .env.example .env          # Edit .env with your values
npm install
npm run dev                   # Starts on http://localhost:5000
```

### 3. Frontend Setup

```bash
cd frontend
cp .env.example .env          # Edit .env with your values
npm install --legacy-peer-deps
npm start                     # Starts on http://localhost:3001
```

### 4. Verify

- Backend health check: `http://localhost:5000/api/health`
- Frontend: `http://localhost:3001` — register an account and start chatting!

---

## 🔐 Environment Variables

### Backend (`backend/.env`)

| Variable | Description | Default |
|----------|-------------|---------|
| `NODE_ENV` | Environment | `development` |
| `PORT` | Server port | `5000` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://localhost:27017/chatterbox` |
| `JWT_SECRET` | Secret for signing access tokens | — |
| `JWT_REFRESH_SECRET` | Secret for signing refresh tokens | — |
| `JWT_EXPIRES_IN` | Access token expiry | `15m` |
| `JWT_REFRESH_EXPIRES_IN` | Refresh token expiry | `7d` |
| `CLIENT_URL` | Frontend URL for CORS | `http://localhost:3001` |
| `COOKIE_SECRET` | Cookie signing secret | — |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name | — |
| `CLOUDINARY_API_KEY` | Cloudinary API key | — |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret | — |

### Frontend (`frontend/.env`)

| Variable | Description | Default |
|----------|-------------|---------|
| `REACT_APP_API_URL` | Backend API base URL | `http://localhost:5000/api` |
| `REACT_APP_SOCKET_URL` | Socket.IO server URL | `http://localhost:5000` |
| `REACT_APP_APP_NAME` | Application name | `ChatterBox` |
| `REACT_APP_MAX_FILE_SIZE` | Max upload size (bytes) | `10485760` |

---

## 🐳 Running with Docker

### Quick Start
```bash
# From project root
docker-compose up -d
```

This starts three services:
- **MongoDB** on port 27017
- **Backend API** on port 5000
- **Frontend (Nginx)** on port 80

### Access
Open `http://localhost` in your browser.

### Stop
```bash
docker-compose down
```

### Custom Environment
```bash
# Create a .env in the project root with overrides
JWT_SECRET=my_super_secret
MONGO_PASSWORD=secure_password
docker-compose up -d
```

---

## 📖 API Documentation

See the full [API Documentation](API_DOCS.md) for all endpoints, request/response formats, and Socket.IO events.

### Quick Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/logout` | Logout |
| GET | `/api/auth/me` | Get current user |
| GET | `/api/users/search?q=` | Search users |
| PUT | `/api/users/profile` | Update profile |
| GET | `/api/conversations` | List conversations |
| POST | `/api/conversations` | Create conversation |
| GET | `/api/conversations/:id/messages` | Get paginated messages |
| POST | `/api/messages` | Send message |
| PUT | `/api/messages/:id` | Edit message |
| DELETE | `/api/messages/:id` | Delete message |
| GET | `/api/messages/search` | Search messages |
| POST | `/api/groups` | Create group |
| POST | `/api/upload` | Upload file |

---

## 🧪 Testing

The backend includes **27 tests** across **5 test suites** covering models and API endpoints.

```bash
cd backend
npx jest --forceExit --detectOpenHandles
```

| Suite | Tests | Description |
|-------|-------|-------------|
| User Model | 6 | Schema validation, password hashing, duplicate detection |
| Message Model | 5 | Message creation, types, soft delete |
| Auth API | 7 | Register, login, refresh, logout, protected routes |
| Messaging API | 5 | Send/get/edit/delete messages, conversation creation |
| Socket Events | 4 | Connection auth, join room, typing indicators |

All tests use **mongodb-memory-server** for isolated in-memory database instances.

---

## Available Scripts

### Backend (`cd backend`)

| Script | Description |
|--------|-------------|
| `npm run dev` | Start dev server with ts-node-dev (hot reload) |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm start` | Run compiled production build |
| `npx jest` | Run all 27 tests |
| `npm run lint` | Lint source files |

### Frontend (`cd frontend`)

| Script | Description |
|--------|-------------|
| `npm start` | Start dev server on port 3001 |
| `npm run build` | Create optimised production build |
| `npm test` | Run test suite |

> **Note:** Frontend requires `--legacy-peer-deps` when installing dependencies.

---

## 📋 Development Phases

- [x] **Phase 1** — Project setup, folder structure, configs
- [x] **Phase 2** — Backend foundation (models, auth, middleware, validators)
- [x] **Phase 3** — Socket.IO integration (real-time messaging, typing, presence)
- [x] **Phase 4** — REST API endpoints (conversations, messages, groups, upload)
- [x] **Phase 5** — Frontend components (chat UI, sidebar, modals, forms)
- [x] **Phase 6** — State management (Context + useReducer, custom hooks)
- [x] **Phase 7** — Styling & responsive design (Tailwind, dark mode, mobile)
- [x] **Phase 8** — File upload system (drag-and-drop, Cloudinary CDN)
- [x] **Phase 9** — Advanced features (emoji picker, search, notifications, links)
- [x] **Phase 10** — Testing (27 backend tests, 5 suites, all passing)
- [x] **Phase 11** — Docker & CI/CD (multi-stage builds, GitHub Actions)
- [x] **Phase 12** — Documentation (README, API docs)

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the **MIT License**. See [LICENSE](LICENSE) for details.

---

## 👤 Author

**Navodita** — Full-Stack Developer

Built as an internship capstone project demonstrating real-time web application development with modern JavaScript/TypeScript technologies.

---

<p align="center">Made with ❤️ using React, Node.js, Socket.IO & MongoDB</p>
