# Screen & Camera Recorder

A professional Next.js screen and camera recording application with advanced features including AI-powered transcription, smart recording, and cloud storage integration.

## Features

- **Screen & Camera Recording** - Record your screen, camera, or both simultaneously
- **Smart Recording** - AI-powered features including voice activation and motion detection
- **Audio Processing** - Advanced audio mixing and effects
- **Transcription** - Automatic speech-to-text transcription
- **Export Options** - Multiple formats and quality settings
- **Cloud Storage** - Upload recordings to Cloudinary

## Authentication Flow

The application uses a client-side authentication system:

1. **Login** - Users authenticate with email/password at `/login`
2. **Session** - Session is stored in localStorage with base64 encoding
3. **Protected Routes** - The middleware protects routes by checking for valid session cookies
4. **API Key Setup** - After login, users can configure their API keys for cloud/AI services

### Protected Routes

The following routes require authentication:
- `/` (homepage with recorder)
- `/api/*` (API routes)

The following routes are public:
- `/login`
- `/register`
- `/api/auth`

## Environment Variables

Copy `env.example` to `.env.local` for local development:

```bash
cp env.example .env.local
```

### Required Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `NEXT_PUBLIC_APP_URL` | Application URL | `http://localhost:3000` |
| `SESSION_SECRET` | Session encryption key (min 32 chars) | `your-secret-key` |
| `JWT_SECRET` | JWT signing key (min 32 chars) | `your-jwt-secret` |
| `ALLOWED_ORIGIN` | CORS allowed origins (comma-separated) | `http://localhost:3000` |

### Optional Variables (for cloud/AI features)

| Variable | Description | Where to get |
|----------|-------------|--------------|
| `OPENAI_API_KEY` | OpenAI for AI features | [OpenAI Platform](https://platform.openai.com/api-keys) |
| `ASSEMBLYAI_API_KEY` | AssemblyAI for transcription | [AssemblyAI](https://www.assemblyai.com/) |
| `CLOUDINARY_API_KEY` | Cloudinary for video storage | [Cloudinary](https://cloudinary.com/console) |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret | [Cloudinary](https://cloudinary.com/console) |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name | [Cloudinary](https://cloudinary.com/console) |

## Local Development

### Prerequisites

- Node.js 18+
- npm or yarn

### Setup

```bash
# Install dependencies
npm install

# Copy environment file
cp env.example .env.local

# Start development server
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) to access the application.

## Docker Deployment

### Development with Docker

```bash
# Start development container
docker-compose up -d app

# View logs
docker-compose logs -f app
```

### Production with Docker

```bash
# Create production environment file
cp .env.local .env.production

# Edit .env.production with real values

# Start production containers
docker-compose -f docker-compose.yml -f docker-compose.prod.yml up -d
```

### Production Build (Manual)

```bash
# Build the application
npm run build

# Start production server
npm start
```

## Docker Configuration

### Files

- `Dockerfile` - Multi-stage build (deps → builder → runner)
- `docker-compose.yml` - Development and production services
- `docker-compose.prod.yml` - Production overrides
- `.dockerignore` - Excludes unnecessary files from build

### Container Security

- Runs as non-root user (`nextjs`)
- Alpine-based images for minimal attack surface
- Health check endpoint at `/api/health`
- Resource limits configured in production

## API Keys Setup

After logging in, you'll be prompted to configure API keys for:

1. **OpenAI API Key** - Enables AI-powered features like smart transcription
2. **AssemblyAI API Key** - Provides audio transcription services

These keys are encrypted and stored in localStorage.

## Project Structure

```
├── app/                      # Next.js app directory
│   ├── api/                  # API routes
│   │   ├── health/          # Health check endpoint
│   │   └── transcribe/      # Transcription endpoint
│   ├── components/          # React components
│   │   ├── recorder/        # Recording-related components
│   │   └── ui/             # UI components (shadcn)
│   ├── login/              # Authentication pages
│   ├── layout.tsx          # Root layout
│   └── page.tsx            # Home page
├── components/             # Shared components
│   ├── ui/                # shadcn/ui components
│   ├── providers.tsx      # App providers
│   └── ...
├── lib/                   # Utilities and context
│   ├── auth-context.tsx   # Authentication context
│   ├── api-keys.ts       # API key utilities
│   └── utils.ts          # Common utilities
├── middleware.ts          # Security middleware
├── next.config.js         # Next.js configuration
└── Dockerfile            # Docker configuration
```

## Security Features

### Middleware

- **Security Headers** - HSTS, CSP, X-Frame-Options, etc.
- **Rate Limiting** - 100 requests per minute per IP
- **CORS** - Configurable allowed origins
- **Route Protection** - Session-based authentication
- **Suspicious Request Blocking** - SQL injection/XSS prevention

### Production Hardening

- Compression enabled
- SWC minification
- Image optimization
- Cache headers for static assets
- Non-root Docker user

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm start` | Start production server |
| `npm run lint` | Run ESLint |

## License

MIT
