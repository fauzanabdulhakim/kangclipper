const { createServer } = require("http");
const next = require("next");

const dev = process.env.NODE_ENV !== "production";
const hostname = "localhost";
const port = parseInt(process.env.PORT || "3000", 10);

const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  createServer(async (req, res) => {
    try {
      // Gunakan WHATWG URL API alih-alih url.parse() yang deprecated (DEP0169)
      const requestUrl = new URL(req.url || "/", `http://${hostname}:${port}`);
      const query = Object.fromEntries(requestUrl.searchParams.entries());
      const parsedUrl = {
        pathname: requestUrl.pathname,
        query,
        search: requestUrl.search,
        href: requestUrl.href,
      };

      // Tidak menyetel COOP/COEP global karena @ffmpeg/core adalah single-thread dan COEP memblokir Direct URL cross-origin
      res.setHeader("X-Frame-Options", "DENY");
      res.setHeader("X-Content-Type-Options", "nosniff");
      res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");

      await handle(req, res, parsedUrl);
    } catch (err) {
      console.error("Error occurred handling", req.url, err);
      res.statusCode = 500;
      res.end("internal server error");
    }
  })
    .once("error", (err) => {
      console.error(err);
      process.exit(1);
    })
    .listen(port, hostname, () => {
      console.log(`> Ready on http://${hostname}:${port}`);
    });
});
