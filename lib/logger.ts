type LogLevel = "debug" | "info" | "warn" | "error";

interface LogContext {
  [key: string]: unknown;
}

interface LoggerOptions {
  context?: LogContext;
  timestamp?: boolean;
}

const SENSITIVE_KEYS = [
  "apiKey",
  "api_key",
  "apikey",
  "token",
  "accessToken",
  "access_token",
  "refreshToken",
  "refresh_token",
  "secret",
  "password",
  "Authorization",
  "authorization",
  "Bearer",
  "bearer",
  "cookie",
  "session",
  "credential",
  "privateKey",
  "private_key",
];

const isProduction = process.env.NODE_ENV === "production";

function redactSensitiveData(obj: unknown): unknown {
  if (obj === null || obj === undefined) return obj;

  if (typeof obj === "string") {
    let redacted = obj;
    SENSITIVE_KEYS.forEach((key) => {
      const regex = new RegExp(`(${key}=)[^&\\s"']+`, "gi");
      redacted = redacted.replace(regex, `$1[REDACTED]`);
    });
    return redacted;
  }

  if (typeof obj === "object" && !Array.isArray(obj)) {
    const redacted: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(obj as Record<string, unknown>)) {
      const lowerKey = key.toLowerCase();
      if (SENSITIVE_KEYS.some((sk) => lowerKey.includes(sk.toLowerCase()))) {
        redacted[key] = "[REDACTED]";
      } else if (typeof value === "object" && value !== null) {
        redacted[key] = redactSensitiveData(value);
      } else {
        redacted[key] = value;
      }
    }
    return redacted;
  }

  if (Array.isArray(obj)) {
    return obj.map(redactSensitiveData);
  }

  return obj;
}

function formatTimestamp(): string {
  return new Date().toISOString();
}

function formatDevLog(
  level: LogLevel,
  message: string,
  context?: LogContext
): string {
  const timestamp = formatTimestamp();
  const colors: Record<LogLevel, string> = {
    debug: "\x1b[36m",
    info: "\x1b[34m",
    warn: "\x1b[33m",
    error: "\x1b[31m",
  };
  const color = colors[level];
  const reset = "\x1b[0m";

  let formatted = `${color}[${timestamp}] [${level.toUpperCase()}]${reset} ${message}`;

  if (context && Object.keys(context).length > 0) {
    const redactedContext = redactSensitiveData(context);
    formatted += `\n${color}Context:${reset} ${JSON.stringify(redactedContext, null, 2)}`;
  }

  return formatted;
}

function formatProdLog(
  level: LogLevel,
  message: string,
  context?: LogContext
): string {
  const logEntry = {
    timestamp: formatTimestamp(),
    level,
    message,
    context: context ? redactSensitiveData(context) : undefined,
    environment: process.env.NODE_ENV || "development",
    service: "screen-recorder-app",
  };

  return JSON.stringify(logEntry);
}

function shouldLog(level: LogLevel): boolean {
  if (isProduction) {
    const prodLevels: LogLevel[] = ["info", "warn", "error"];
    return prodLevels.includes(level);
  }
  return true;
}

function log(level: LogLevel, message: string, options?: LoggerOptions) {
  if (!shouldLog(level)) return;

  const { context = {} } = options || {};
  const mergedContext = { ...context };

  if (isProduction) {
    console.log(formatProdLog(level, message, mergedContext));
  } else {
    const formatted = formatDevLog(level, message, mergedContext);
    switch (level) {
      case "debug":
        console.debug(formatted);
        break;
      case "info":
        console.info(formatted);
        break;
      case "warn":
        console.warn(formatted);
        break;
      case "error":
        console.error(formatted);
        break;
    }
  }
}

export const logger = {
  debug: (message: string, context?: LogContext) =>
    log("debug", message, { context }),

  info: (message: string, context?: LogContext) =>
    log("info", message, { context }),

  warn: (message: string, context?: LogContext) =>
    log("warn", message, { context }),

  error: (message: string, context?: LogContext) =>
    log("error", message, { context }),

  withContext: (context: LogContext) => ({
    debug: (message: string) => log("debug", message, { context }),
    info: (message: string) => log("info", message, { context }),
    warn: (message: string) => log("warn", message, { context }),
    error: (message: string) => log("error", message, { context }),
  }),
};
