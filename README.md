# ChatFlow - AI Chatbot Builder SaaS

<div align="center">

![ChatFlow Logo](https://via.placeholder.com/200x60/3B82F6/FFFFFF?text=ChatFlow)

**AI-Powered Chatbot Builder for Small Businesses**

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.5-blue.svg)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-18.3-blue.svg)](https://reactjs.org/)
[![Node.js](https://img.shields.io/badge/Node.js-20-green.svg)](https://nodejs.org/)

[Features](#-features) • [Quick Start](#-quick-start) • [Documentation](#-documentation) • [Deployment](#-deployment) • [Support](#-support)

</div>

---

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Quick Start](#-quick-start)
- [Installation](#-installation)
- [Configuration](#-configuration)
- [Development](#-development)
- [Docker Deployment](#-docker-deployment)
- [CI/CD](#cicd)
- [API Documentation](#-api-documentation)
- [Project Structure](#-project-structure)
- [Database Schema](#-database-schema)
- [Security](#-security)
- [Troubleshooting](#-troubleshooting)
- [Contributing](#-contributing)
- [License](#-license)

---

## Overview

ChatFlow is a production-ready AI-powered chatbot builder SaaS platform that enables small businesses to create intelligent customer support chatbots without any coding. Simply upload FAQ documents (PDFs, text files, or website URLs), and ChatFlow automatically generates a smart chatbot powered by GPT-4 that can answer customer questions 24/7.

### Key Highlights

- 🚀 **No Coding Required** - User-friendly interface for non-technical users
- 🤖 **AI-Powered** - GPT-4 with RAG (Retrieval Augmented Generation)
- 📄 **Multiple Document Types** - PDF, text files, and website URLs
- 🔄 **Real-time Streaming** - ChatGPT-like streaming responses
- 📊 **Analytics Dashboard** - Track conversations and performance
- 💳 **Subscription Management** - Free, Pro, and Enterprise tiers
- 🔒 **Enterprise Security** - GDPR compliant, SOC 2 ready
- 📱 **Mobile-Friendly** - Responsive chat widget for all devices
- 🐳 **Docker Ready** - Production-ready containerization
- 🔄 **CI/CD** - Automated deployment pipeline

---

## ✨ Features

### Core Features

- ✅ **User Authentication** - JWT-based secure authentication
- ✅ **Chatbot Management** - Create, edit, and manage multiple chatbots
- ✅ **Document Upload** - Support for PDFs, text files, and website URLs
- ✅ **AI Processing** - Automatic text extraction, chunking, and vector embedding
- ✅ **Vector Search** - Pinecone integration for semantic search
- ✅ **RAG-Powered Chat** - Context-aware AI responses using your documents
- ✅ **Streaming Responses** - Real-time streaming chat interface
- ✅ **Customization** - Customize chatbot appearance, colors, and behavior
- ✅ **Analytics** - Track conversations, satisfaction, and performance metrics
- ✅ **API Key Management** - Secure API key generation and regeneration
- ✅ **Subscription Tiers** - Free, Pro, and Enterprise plans with limits
- ✅ **Document Management** - Upload, view, and delete documents
- ✅ **Session Management** - Persistent chat sessions
- ✅ **Public Chat Interface** - Shareable chat links and embed codes

### User Interface

- ✅ **Modern Landing Page** - Beautiful, responsive landing page with FAQ
- ✅ **Dashboard** - Overview of chatbots, conversations, and analytics
- ✅ **Chatbot Builder** - Step-by-step chatbot creation wizard
- ✅ **Document Upload** - Drag-and-drop file upload with progress tracking
- ✅ **Chat Interface** - Real-time chat with streaming responses
- ✅ **Settings** - Account, subscription, and API key management
- ✅ **Mobile Responsive** - Works perfectly on all devices

### Technical Features

- ✅ **TypeScript** - Full type safety across frontend and backend
- ✅ **PostgreSQL** - Robust relational database
- ✅ **Pinecone** - Vector database for semantic search
- ✅ **OpenAI Integration** - GPT-4 for embeddings and chat completions
- ✅ **LangSmith Tracing** - Optional AI observability
- ✅ **File Processing** - Automatic cleanup after processing
- ✅ **Error Handling** - Comprehensive error handling and logging
- ✅ **Health Checks** - API health monitoring
- ✅ **Docker Support** - Multi-stage builds and docker-compose
- ✅ **CI/CD Pipeline** - GitHub Actions for automated deployment

---

## 🛠️ Tech Stack

### Frontend

- **React 18.3** - UI library
- **TypeScript 5.5** - Type safety
- **Vite 5.4** - Build tool and dev server
- **Tailwind CSS 3.4** - Utility-first CSS framework
- **React Router 6.21** - Client-side routing
- **Zustand 4.4** - State management
- **React Hook Form 7.49** - Form handling
- **Lucide React** - Icon library

### Backend

- **Node.js 20** - Runtime
- **Express.js 4.18** - Web framework
- **TypeScript 5.5** - Type safety
- **PostgreSQL 16** - Relational database
- **Pinecone** - Vector database
- **OpenAI API** - GPT-4 embeddings and completions
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **Multer** - File upload handling
- **pdf-parse** - PDF text extraction
- **cheerio** - Web scraping
- **axios** - HTTP client

### Infrastructure

- **Docker** - Containerization
- **Docker Compose** - Multi-container orchestration
- **Nginx** - Reverse proxy and static file serving
- **GitHub Actions** - CI/CD pipeline
- **PostgreSQL** - Database
- **Pinecone** - Vector storage

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** 20+ and npm
- **Docker** and Docker Compose (for containerized deployment)
- **PostgreSQL** 16+ (if running without Docker)
- **OpenAI API Key** - Get from [OpenAI](https://platform.openai.com/api-keys)
- **Pinecone API Key** - Get from [Pinecone](https://www.pinecone.io/)

### Option 1: Docker (Recommended for Production)

```bash
# Clone the repository
git clone https://github.com/yourusername/chatflow.git
cd chatflow

# Copy environment variables
cp .env.example .env
cp server/.env.example server/.env

# Edit .env files with your configuration
# Required: JWT_SECRET, OPENAI_API_KEY, PINECONE_API_KEY

# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

The application will be available at:
- **Frontend**: http://localhost:80
- **Backend API**: http://localhost:3000
- **PostgreSQL**: localhost:5432

### Option 2: Local Development

```bash
# Install frontend dependencies
npm install

# Install backend dependencies
cd server
npm install
cd ..

# Set up PostgreSQL database (see Configuration section)

# Start backend (Terminal 1)
cd server
npm run dev

# Start frontend (Terminal 2)
npm run dev
```

---

## 📦 Installation

### Step 1: Clone Repository

```bash
git clone https://github.com/yourusername/chatflow.git
cd chatflow
```

### Step 2: Install Dependencies

```bash
# Frontend
npm install

# Backend
cd server
npm install
cd ..
```

### Step 3: Set Up Database

**Using Docker:**
```bash
docker-compose -f docker-compose.dev.yml up -d postgres
```

**Using Local PostgreSQL:**
```bash
# Create database
psql -U postgres
CREATE DATABASE chatflow;
\q

# Run schema
psql -U postgres -d chatflow -f database/schema-local.sql
```

**Using Setup Script:**
```bash
cd server
npm run setup-db
```

### Step 4: Configure Environment Variables

Copy the example files and fill in your values:

```bash
# Root .env (for frontend)
cp .env.example .env

# Server .env (for backend)
cp server/.env.example server/.env
```

Edit both `.env` files with your configuration (see [Configuration](#-configuration) section).

---

## ⚙️ Configuration

### Environment Variables

#### Frontend (`.env`)

```env
VITE_API_URL=http://localhost:3000
```

#### Backend (`server/.env`)

```env
# Database
POSTGRES_DB=chatflow
POSTGRES_USER=postgres
POSTGRES_PASSWORD=your_secure_password
POSTGRES_PORT=5432
DATABASE_URL=postgresql://postgres:password@localhost:5432/chatflow

# JWT
JWT_SECRET=your_jwt_secret_min_32_characters

# OpenAI
OPENAI_API_KEY=sk-your-openai-api-key

# Pinecone
PINECONE_API_KEY=your-pinecone-api-key
PINECONE_INDEX_NAME=chatflow
PINECONE_CLOUD=aws

# LangSmith (Optional)
LANGSMITH_API_KEY=your-langsmith-api-key
LANGSMITH_PROJECT=chatflow
LANGSMITH_TRACING=true

# CORS
CORS_ORIGIN=http://localhost:5173,http://localhost:80

# Server
PORT=3000
NODE_ENV=production
```

### Required API Keys

1. **OpenAI API Key**
   - Sign up at [OpenAI Platform](https://platform.openai.com/)
   - Create an API key
   - Add billing information
   - Set `OPENAI_API_KEY` in `server/.env`

2. **Pinecone API Key**
   - Sign up at [Pinecone](https://www.pinecone.io/)
   - Create an index (dimension: 1536 for OpenAI embeddings)
   - Get your API key
   - Set `PINECONE_API_KEY` in `server/.env`

3. **JWT Secret**
   - Generate a secure random string (minimum 32 characters)
   - Use: `openssl rand -base64 32`
   - Set `JWT_SECRET` in `server/.env`

---

## 💻 Development

### Development Scripts

**Frontend:**
```bash
npm run dev          # Start dev server (http://localhost:5173)
npm run build        # Build for production
npm run preview      # Preview production build
npm run lint         # Run ESLint
npm run typecheck    # TypeScript type checking
```

**Backend:**
```bash
cd server
npm run dev          # Start dev server with hot reload
npm run build        # Build TypeScript
npm run start        # Start production server
npm run typecheck    # TypeScript type checking
npm run setup-db     # Set up database
```

### Project Structure

```
chatflow/
├── .github/
│   └── workflows/
│       └── deploy.yml          # CI/CD pipeline
├── database/
│   ├── schema-local.sql        # PostgreSQL schema
│   └── schema.sql              # Legacy Supabase schema
├── server/
│   ├── src/
│   │   ├── config/
│   │   │   └── database.ts     # Database connection
│   │   ├── middleware/
│   │   │   └── auth.ts         # JWT authentication
│   │   ├── routes/
│   │   │   ├── auth.ts         # Authentication routes
│   │   │   ├── chatbots.ts    # Chatbot CRUD
│   │   │   ├── documents.ts   # Document upload/management
│   │   │   ├── chat.ts         # Public chat endpoint
│   │   │   ├── analytics.ts    # Analytics routes
│   │   │   ├── subscription.ts # Subscription management
│   │   │   └── health.ts       # Health check
│   │   ├── services/
│   │   │   ├── documentProcessor.ts  # Document processing
│   │   │   ├── openaiService.ts      # OpenAI integration
│   │   │   ├── pineconeService.ts    # Pinecone integration
│   │   │   ├── vectorSearch.ts       # Vector search
│   │   │   └── langsmithService.ts   # LangSmith tracing
│   │   └── index.ts            # Server entry point
│   ├── scripts/
│   │   ├── setup-db.js         # Database setup
│   │   └── run-schema.js       # Schema execution
│   ├── uploads/                # Uploaded files (gitignored)
│   ├── Dockerfile              # Backend Docker image
│   └── package.json
├── src/
│   ├── components/
│   │   ├── ChatWidget.tsx      # Chat widget component
│   │   ├── Layout.tsx           # App layout
│   │   └── ProtectedRoute.tsx  # Route protection
│   ├── pages/
│   │   ├── Landing.tsx          # Landing page
│   │   ├── Login.tsx            # Login page
│   │   ├── Register.tsx         # Registration
│   │   ├── Dashboard.tsx        # Dashboard
│   │   ├── Chatbots.tsx         # Chatbot list
│   │   ├── CreateChatbot.tsx    # Create chatbot
│   │   ├── ChatbotDetail.tsx    # Chatbot details
│   │   ├── ChatbotSetup.tsx     # Document upload
│   │   ├── CustomizeChatbot.tsx  # Customization
│   │   ├── ChatInterface.tsx    # Chat UI
│   │   ├── Analytics.tsx         # Analytics
│   │   ├── Settings.tsx         # Settings
│   │   ├── Subscription.tsx     # Subscription management
│   │   ├── ApiKeys.tsx          # API key management
│   │   └── FAQ.tsx              # FAQ page
│   ├── lib/
│   │   └── api.ts               # API client
│   ├── store/
│   │   └── authStore.ts         # Auth state (Zustand)
│   └── types/
│       └── index.ts             # TypeScript types
├── .dockerignore
├── .gitignore
├── docker-compose.yml           # Production Docker Compose
├── docker-compose.dev.yml       # Development Docker Compose
├── Dockerfile                   # Frontend Docker image
├── nginx.conf                   # Nginx configuration
├── package.json
└── README.md
```

---

## 🐳 Docker Deployment

### Production Deployment

```bash
# Build and start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down

# Stop and remove volumes
docker-compose down -v
```

### Development with Docker

```bash
# Start only PostgreSQL
docker-compose -f docker-compose.dev.yml up -d postgres

# Run frontend and backend locally
npm run dev
cd server && npm run dev
```

### Docker Images

- **Frontend**: Multi-stage build with Nginx
- **Backend**: Node.js 20 Alpine with TypeScript compilation
- **PostgreSQL**: Official PostgreSQL 16 Alpine image

### Environment Variables in Docker

Set environment variables in `docker-compose.yml` or use a `.env` file:

```bash
# .env file for docker-compose
POSTGRES_PASSWORD=secure_password
JWT_SECRET=your_jwt_secret
OPENAI_API_KEY=your_key
PINECONE_API_KEY=your_key
```

---

## 🔄 CI/CD

### GitHub Actions

The project includes a CI/CD pipeline (`.github/workflows/deploy.yml`) that:

1. **Builds** Docker images for frontend and backend
2. **Pushes** images to GitHub Container Registry
3. **Deploys** to your server on push to `main` branch

### Setup CI/CD

1. **Add GitHub Secrets:**
   - `DEPLOY_HOST` - Your server IP/hostname
   - `DEPLOY_USER` - SSH username
   - `DEPLOY_SSH_KEY` - Private SSH key
   - `DEPLOY_PORT` - SSH port (default: 22)

2. **Configure Server:**
   ```bash
   # On your server
   mkdir -p /opt/chatflow
   cd /opt/chatflow
   git clone https://github.com/yourusername/chatflow.git .
   # Add .env files
   docker-compose up -d
   ```

3. **Automatic Deployment:**
   - Push to `main` branch triggers deployment
   - Pull requests only build images (no deployment)

---

## 📡 API Documentation

### Authentication

**Register:**
```http
POST /api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123",
  "name": "John Doe"
}
```

**Login:**
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

### Chatbots

**Create Chatbot:**
```http
POST /api/chatbots
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Support Bot",
  "industry": "E-commerce",
  "use_case": "Customer Support"
}
```

**List Chatbots:**
```http
GET /api/chatbots
Authorization: Bearer <token>
```

### Documents

**Upload Document:**
```http
POST /api/documents
Authorization: Bearer <token>
Content-Type: multipart/form-data

file: <file>
chatbot_id: <uuid>
```

**List Documents:**
```http
GET /api/documents?chatbot_id=<uuid>
Authorization: Bearer <token>
```

### Chat

**Send Message (Streaming):**
```http
POST /api/chat/:apiKey?stream=true
Content-Type: application/json

{
  "message": "What is your return policy?",
  "session_id": "optional-session-id"
}
```

**Get Chatbot Info:**
```http
GET /api/chat/:apiKey/info
```

### Health Check

```http
GET /api/health
```

See `CUSTOMER_USER_GUIDE.md` for complete API documentation.

---

## 🗄️ Database Schema

### Main Tables

- **users** - User accounts, passwords (hashed), subscription info
- **chatbots** - Chatbot configurations with API keys
- **documents** - Uploaded documents and URLs
- **document_chunks** - Processed chunks (metadata only, vectors in Pinecone)
- **chat_sessions** - Chat conversation sessions
- **chat_messages** - Individual chat messages
- **analytics** - Daily aggregated analytics

See `database/schema-local.sql` for complete schema.

---

## 🔒 Security

### Implemented Security Features

- ✅ **JWT Authentication** - Secure token-based auth
- ✅ **Password Hashing** - bcryptjs with salt rounds
- ✅ **CORS Configuration** - Restricted origins
- ✅ **File Upload Validation** - Type and size limits
- ✅ **SQL Injection Prevention** - Parameterized queries
- ✅ **Environment Variables** - Sensitive data in .env
- ✅ **API Key Security** - Secure generation and storage
- ✅ **HTTPS Ready** - Configured for SSL/TLS

### Security Best Practices

1. **Never commit `.env` files**
2. **Use strong JWT secrets** (minimum 32 characters)
3. **Rotate API keys regularly**
4. **Enable HTTPS in production**
5. **Keep dependencies updated**
6. **Monitor for security vulnerabilities**

---

## 🐛 Troubleshooting

### Common Issues

**Database Connection Error:**
```bash
# Check PostgreSQL is running
docker-compose ps

# Check connection string in .env
# Verify credentials
```

**Document Processing Stuck:**
- Check OpenAI API key is valid
- Verify Pinecone API key and index exists
- Check file size limits (20MB PDF, 50MB text)
- Review server logs: `docker-compose logs backend`

**Chatbot Not Responding:**
- Verify chatbot is active
- Check API key is correct
- Ensure documents are processed (status: "Ready")
- Check browser console for errors

**Build Errors:**
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install

# Clear Docker cache
docker-compose build --no-cache
```

See `CUSTOMER_USER_GUIDE.md` for detailed troubleshooting.

---

## 📚 Documentation

- **[Customer User Guide](CUSTOMER_USER_GUIDE.md)** - Complete user documentation
- **[FAQ Page](src/pages/FAQ.tsx)** - Frequently asked questions
- **[Database Schema](database/schema-local.sql)** - Database structure

---

## 🤝 Contributing

This is a private project. For questions or issues:

1. Check existing documentation
2. Review troubleshooting section
3. Contact the development team

---

## 📄 License

MIT License - see LICENSE file for details

---

## 🙏 Acknowledgments

- **OpenAI** - GPT-4 API
- **Pinecone** - Vector database
- **React** - UI framework
- **PostgreSQL** - Database
- **Express.js** - Web framework

---

## 📞 Support

- **Email**: support@chatflow.com
- **Documentation**: See `CUSTOMER_USER_GUIDE.md`
- **FAQ**: Visit `/faq` in the application

---

<div align="center">

**Built with ❤️ by the ChatFlow Team**

[Website](https://chatflow.com) • [Documentation](CUSTOMER_USER_GUIDE.md) • [Issues](https://github.com/yourusername/chatflow/issues)

</div>
