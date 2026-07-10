import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";

async function startServer() {
  const app = express();
  const PORT = 3000;

  const isProd = process.env.NODE_ENV === "production" || 
                 process.argv[1]?.endsWith(".cjs") || 
                 process.argv[1]?.includes("dist");

  // Security headers middleware to satisfy HTTP Observatory criteria and harden the app
  app.use((req, res, next) => {
    // 1. Robust Content Security Policy (CSP)
    if (isProd) {
      res.setHeader(
        "Content-Security-Policy",
        "default-src 'none'; " +
        "script-src 'self'; " +
        "style-src 'self' https://fonts.googleapis.com; " +
        "font-src 'self' https://fonts.gstatic.com; " +
        "img-src 'self' data: https:; " +
        "connect-src 'self' https:; " +
        "frame-ancestors 'self' https://ai.studio https://*.google.com https://*.googleusercontent.com https://*.run.app; " +
        "base-uri 'self'; " +
        "form-action 'self'; " +
        "object-src 'none';"
      );
    } else {
      res.setHeader(
        "Content-Security-Policy",
        "default-src 'none'; " +
        "script-src 'self' 'unsafe-inline' 'unsafe-eval'; " +
        "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; " +
        "font-src 'self' data: https://fonts.gstatic.com; " +
        "img-src 'self' data: https:; " +
        "connect-src 'self' ws: wss: http: https:; " +
        "frame-ancestors 'self' https://ai.studio https://*.google.com https://*.googleusercontent.com https://*.run.app; " +
        "base-uri 'self'; " +
        "form-action 'self';"
      );
    }

    // 2. X-Content-Type-Options to prevent MIME-sniffing
    res.setHeader("X-Content-Type-Options", "nosniff");

    // 3. Referrer-Policy to protect user privacy
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");

    // 4. Strict-Transport-Security (HSTS) for enforcing HTTPS
    res.setHeader("Strict-Transport-Security", "max-age=63072000; includeSubDomains; preload");

    // 5. Modern Permissions-Policy
    res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");

    // 6. X-XSS-Protection legacy safeguard
    res.setHeader("X-XSS-Protection", "1; mode=block");

    // 7. Cross-Origin-Resource-Policy (CORP) to secure resources
    res.setHeader("Cross-Origin-Resource-Policy", "same-origin");

    // 8. Cross-Origin-Opener-Policy (COOP) for browsing context isolation
    res.setHeader("Cross-Origin-Opener-Policy", "same-origin-allow-popups");

    next();
  });

  // API routes can go here
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // Serve static robots.txt with text/plain content type to pass SEO audit
  app.get("/robots.txt", (req, res) => {
    res.type("text/plain");
    res.send("User-agent: *\nAllow: /\n");
  });

  // Serve static llms.txt with text/plain content type to pass agentic-browsing audit
  app.get("/llms.txt", (req, res) => {
    res.type("text/plain");
    res.send("# Y-BOCS Clinical Companion Tool\n\nInteractive Yale-Brown Obsessive-Compulsive Scale clinical-grade diagnostic companion.\n\n- [Y-BOCS Assessment Tool](https://y-bocs-assessment-793190615625.us-east1.run.app/)\n- [PubMed Study by Goodman et al. (1989)](https://pubmed.ncbi.nlm.nih.gov/2684084/)\n");
  });

  // Integration with Vite
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
