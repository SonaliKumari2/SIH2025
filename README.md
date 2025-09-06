# EcoQuest - Environmental Action Platform for India

EcoQuest is a comprehensive platform designed to empower Indian students and educational institutions to take meaningful action for environmental sustainability. Built with modern web technologies, it provides tools for tracking environmental impact, earning EcoPoints, and connecting with like-minded students and schools across India.

## 🌟 Key Features

- **Student-Focused**: Designed specifically for students and educational institutions
- **EcoPoints System**: Gamified point system that rewards sustainable actions
- **School Partnerships**: Connect with educational institutions across India
- **NGO Collaborations**: Work with leading Indian environmental organizations
- **Mobile-First Design**: Responsive design optimized for all devices
- **Accessibility**: WCAG compliant with screen reader support

## 🏗️ Architecture

```mermaid
graph TB
    subgraph "Client (React + Vite)"
        A[React App] --> B[React Router]
        A --> C[Zustand Store]
        A --> D[React Query]
        A --> E[Tailwind CSS]
    end

    subgraph "Server (Node + Express)"
        F[Express Server] --> G[MongoDB]
        F --> H[Authentication]
        F --> I[API Routes]
        F --> J[Validation]
    end

    subgraph "Shared Package"
        K[Constants]
        L[Utilities]
        M[Types]
    end

    A --> F
    F --> K
    A --> K

    subgraph "Development Tools"
        N[ESLint]
        O[Prettier]
        P[Husky]
        Q[Jest/Vitest]
    end

    A --> N
    F --> N
    P --> N
    P --> Q
```

## 🚀 Tech Stack

### Frontend (Client)

- **React 18** - UI library
- **Vite** - Build tool and dev server
- **React Router** - Client-side routing
- **Zustand** - State management
- **React Query** - Server state management
- **Tailwind CSS** - Styling framework

### Backend (Server)

- **Node.js** - Runtime environment
- **Express** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM
- **Joi + Celebrate** - Input validation

### Development Tools

- **ESLint** - Code linting
- **Prettier** - Code formatting
- **Husky** - Git hooks
- **Concurrently** - Run multiple processes

## 📦 Project Structure

```
ecoquest/
├── packages/
│   ├── client/          # React frontend
│   │   ├── src/
│   │   │   ├── components/
│   │   │   ├── pages/
│   │   │   ├── stores/
│   │   │   ├── services/
│   │   │   └── __tests__/
│   │   ├── package.json
│   │   └── vite.config.js
│   ├── server/          # Express backend
│   │   ├── config/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── __tests__/
│   │   ├── package.json
│   │   └── index.js
│   └── shared/          # Shared utilities
│       ├── index.js
│       └── package.json
├── .husky/              # Git hooks
├── package.json         # Root package.json
├── .eslintrc.js
├── .prettierrc
└── README.md
```

## 🛠️ Setup Instructions

### Prerequisites

- Node.js (v18 or higher)
- npm (v9 or higher)
- MongoDB (local or cloud instance)

### 1. Clone and Install Dependencies

```bash
git clone <repository-url>
cd ecoquest
npm install
```

### 2. Environment Configuration

#### Server Environment

Create `packages/server/.env` from `packages/server/env.example`:

```bash
cp packages/server/env.example packages/server/.env
```

Edit `packages/server/.env`:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database
MONGODB_URI=mongodb://localhost:27017/ecoquest

# CORS
CORS_ORIGIN=http://localhost:5173
```

#### Client Environment

Create `packages/client/.env` from `packages/client/env.example`:

```bash
cp packages/client/env.example packages/client/.env
```

Edit `packages/client/.env`:

```env
# Client Configuration
VITE_API_URL=http://localhost:5000/api/v1
```

### 3. Database Setup

Make sure MongoDB is running locally or update the `MONGODB_URI` in your server `.env` file to point to your MongoDB instance.

### 4. Development

```bash
# Run both client and server in development mode
npm run dev

# Or run individually:
npm run dev --workspace=client
npm run dev --workspace=server
```

The application will be available at:

- **Client**: http://localhost:5173
- **Server**: http://localhost:5000
- **Health Check**: http://localhost:5000/api/v1/health

## 🚀 Quick Start

### 1. Clone and Install

```bash
git clone <repository-url>
cd ecoquest
npm install
```

### 2. Environment Setup

```bash
# Server environment
cp packages/server/env.example packages/server/.env
# Edit packages/server/.env with your MongoDB URI

# Client environment
cp packages/client/env.example packages/client/.env
# Edit packages/client/.env with your API URL
```

### 3. Start Development

```bash
npm run dev
```

Visit http://localhost:5173 to see the marketing site!

## 📜 Available Scripts

### Root Level

```bash
npm run dev          # Run client and server concurrently
npm run build        # Build both client and server
npm run start        # Start production server
npm run lint         # Lint all packages
npm run lint:fix     # Fix linting issues
npm run format       # Format code with Prettier
```

### Client Package

```bash
npm run dev --workspace=client          # Start Vite dev server
npm run build --workspace=client        # Build for production
npm run preview --workspace=client      # Preview production build
```

### Server Package

```bash
npm run dev --workspace=server          # Start with nodemon
npm run build --workspace=server        # Build server
npm run start --workspace=server        # Start production server
```

## 🚀 Production Deployment

### Build for Production

```bash
npm run build
```

### Environment Variables for Production

#### Server

```env
NODE_ENV=production
PORT=5000
MONGODB_URI=mongodb://your-production-db/ecoquest
CORS_ORIGIN=https://your-domain.com
```

#### Client

```env
VITE_API_URL=https://your-api-domain.com/api/v1
```

## 🔧 Development Guidelines

### Code Style

- Use ESLint and Prettier for consistent code formatting
- Follow the existing code patterns and conventions
- Write meaningful commit messages

### Git Workflow

- Use consistent code formatting with ESLint and Prettier
- Write meaningful commit messages
- Follow conventional commit patterns

### API Design

- All API routes are under `/api/v1/`
- Use proper HTTP status codes
- Implement input validation for all endpoints
- Follow RESTful conventions

## 📚 Key Features

### Current Features

- ✅ **Clean Marketing Site**: Professional landing pages with modern design
- ✅ **Reusable Components**: Button, Card, SectionHeader, Stat, FAQ components
- ✅ **Request Demo Form**: Contact form with validation and API integration
- ✅ **FAQ Accordion**: Interactive FAQ section with accessibility features
- ✅ **Coming Soon Banner**: App launch announcement with waitlist signup
- ✅ **Mobile-First Design**: Responsive layout optimized for all devices
- ✅ **Accessibility**: WCAG compliant with skip links, ARIA labels, and focus management
- ✅ **Express API**: Contact endpoint with Joi validation and logging
- ✅ **Code Quality**: ESLint and Prettier for consistent formatting

### Content Sections

- ✅ **Home**: Hero, stats, features, coming soon banner
- ✅ **About**: Mission, why it matters, values, story
- ✅ **Features**: How EcoPoints work, core features, coming soon
- ✅ **Impact**: Student stories, school partnerships, NGO collaborations
- ✅ **Contact**: Request demo form, FAQ, contact information

### Planned Features

- 🔄 User authentication and authorization
- 🔄 Carbon footprint tracking with EcoPoints
- 🔄 Environmental challenges and competitions
- 🔄 Community forums and social features
- 🔄 Impact analytics and reporting
- 🔄 Mobile app (iOS/Android)
- 🔄 Smart home integration

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests and linting
5. Submit a pull request
