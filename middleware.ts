import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

interface RateLimitEntry {
  count: number;
  resetTime: number;
}

const rateLimitMap = new Map<string, RateLimitEntry>();
const RATE_LIMIT_MAX = 100;
const RATE_LIMIT_WINDOW_MS = 60 * 1000;

const SECURITY_HEADERS = {
  'X-DNS-Prefetch-Control': 'on',
  'Strict-Transport-Security': 'max-age=63072000; includeSubDomains; preload',
  'X-Frame-Options': 'SAMEORIGIN',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'origin-when-cross-origin',
  'Content-Security-Policy': [
    "default-src 'self'",
    "script-src 'self' 'unsafe-eval' 'unsafe-inline'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "media-src 'self' blob:",
    "connect-src 'self' https://api.cloudinary.com https://api.openai.com",
    "worker-src 'self' blob:",
  ].join('; '),
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
};

const SUSPICIOUS_PATTERNS = [
  /<script[^>]*>/i,
  /javascript:/i,
  /on\w+\s*=/i,
  /eval\s*\(/i,
  /expression\s*\(/i,
  /url\s*\(/i,
];

const PROTECTED_ROUTES = ['/api/', '/dashboard', '/settings'];
const PUBLIC_ROUTES = ['/login', '/register', '/api/auth', '/api/transcribe'];
const CORS_ALLOWED_ORIGINS = process.env.ALLOWED_ORIGIN?.split(',').map(o => o.trim()) || ['http://localhost:3000'];

function isProtectedRoute(pathname: string): boolean {
  return PROTECTED_ROUTES.some((route) => pathname.startsWith(route));
}

function isPublicRoute(pathname: string): boolean {
  return PUBLIC_ROUTES.some((route) => pathname.startsWith(route));
}

function getClientIP(request: NextRequest): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  return request.headers.get('x-real-ip') || '127.0.0.1';
}

function checkRateLimit(ip: string): { allowed: boolean; remaining: number; resetTime: number } {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);

  if (!entry || now > entry.resetTime) {
    const resetTime = now + RATE_LIMIT_WINDOW_MS;
    rateLimitMap.set(ip, { count: 1, resetTime });
    return { allowed: true, remaining: RATE_LIMIT_MAX - 1, resetTime };
  }

  if (entry.count >= RATE_LIMIT_MAX) {
    return { allowed: false, remaining: 0, resetTime: entry.resetTime };
  }

  entry.count++;
  return { allowed: true, remaining: RATE_LIMIT_MAX - entry.count, resetTime: entry.resetTime };
}

function hasSuspiciousHeaders(request: NextRequest): boolean {
  const suspiciousHeaders = [
    'x-forwarded-for',
    'x-real-ip',
    'x-request-id',
    'cf-connecting-ip',
    'cf-ipcountry',
  ];

  const headersArray = Array.from(request.headers.entries());
  for (const header of headersArray) {
    const [name, value] = header;
    if (suspiciousHeaders.includes(name.toLowerCase())) {
      continue;
    }
    if (typeof value === 'string' && SUSPICIOUS_PATTERNS.some((pattern) => pattern.test(value))) {
      return true;
    }
  }
  return false;
}

function validateSession(request: NextRequest): boolean {
  const sessionCookie = request.cookies.get('session');
  if (!sessionCookie) {
    return false;
  }
  return sessionCookie.value.length > 0;
}

function addSecurityHeaders(response: NextResponse): NextResponse {
  const headers = response.headers;
  Object.entries(SECURITY_HEADERS).forEach(([key, value]) => {
    headers.set(key, value);
  });
  return response;
}

function handleCors(request: NextRequest): Response | null {
  const origin = request.headers.get('origin');
  if (origin && CORS_ALLOWED_ORIGINS.includes(origin)) {
    const response = new NextResponse(null, { status: 204 });
    response.headers.set('Access-Control-Allow-Origin', origin);
    response.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-API-Key');
    response.headers.set('Access-Control-Allow-Credentials', 'true');
    response.headers.set('Access-Control-Max-Age', '86400');
    return response;
  }
  return null;
}

function logSecurityEvent(event: string, details: Record<string, unknown>): void {
  if (process.env.NODE_ENV === 'production') {
    console.log(JSON.stringify({
      timestamp: new Date().toISOString(),
      event,
      ...details,
    }));
  }
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith('/_next') || pathname.startsWith('/favicon')) {
    return NextResponse.next();
  }

  if (request.method === 'OPTIONS') {
    const corsResponse = handleCors(request);
    if (corsResponse) return corsResponse;
    return new NextResponse(null, { status: 204 });
  }

  const clientIP = getClientIP(request);

  if (hasSuspiciousHeaders(request)) {
    logSecurityEvent('SUSPICIOUS_REQUEST', {
      ip: clientIP,
      pathname,
      userAgent: request.headers.get('user-agent'),
    });
    return new NextResponse('Forbidden', { status: 403 });
  }

  const rateLimitResult = checkRateLimit(clientIP);
  if (!rateLimitResult.allowed) {
    logSecurityEvent('RATE_LIMIT_EXCEEDED', {
      ip: clientIP,
      pathname,
    });
    return new NextResponse('Too Many Requests', {
      status: 429,
      headers: {
        'Retry-After': Math.ceil((rateLimitResult.resetTime - Date.now()) / 1000).toString(),
        'X-RateLimit-Limit': RATE_LIMIT_MAX.toString(),
        'X-RateLimit-Remaining': '0',
        'X-RateLimit-Reset': rateLimitResult.resetTime.toString(),
      },
    });
  }

  if (isProtectedRoute(pathname) && !isPublicRoute(pathname)) {
    if (!validateSession(request)) {
      const loginUrl = new URL('/login', request.url);
      loginUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  const response = NextResponse.next();
  addSecurityHeaders(response);

  response.headers.set('X-RateLimit-Limit', RATE_LIMIT_MAX.toString());
  response.headers.set('X-RateLimit-Remaining', rateLimitResult.remaining.toString());
  response.headers.set('X-RateLimit-Reset', rateLimitResult.resetTime.toString());

  return response;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
