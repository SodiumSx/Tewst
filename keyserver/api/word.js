// Split-key endpoint for the v19/v20 loader.
// Returns the SERVER_WORD for a build as plain text.
// - ?key=<id>  : look up WORDS[key] (per-buyer / per-build words)
// - no key     : fall back to process.env.SERVER_WORD
// Unknown key returns 404 text, which the artifact reads as word 0
// and fails its integrity check (by design).
const WORDS = {
  // id: "word" — keep in sync with --server-word used at build time.
  demo: "987654321",
  // buyer1: "111222333",
};

module.exports = (req, res) => {
  const url = new URL(req.url, "http://localhost");
  const key = url.searchParams.get("key");
  let word = null;
  if (key) {
    word = WORDS[key] || null;
  } else if (process.env.SERVER_WORD) {
    word = process.env.SERVER_WORD;
  }
  if (!word) {
    res.statusCode = 404;
    res.setHeader("Content-Type", "text/plain");
    res.end("not found");
    return;
  }
  res.statusCode = 200;
  res.setHeader("Content-Type", "text/plain");
  res.setHeader("Cache-Control", "no-store");
  res.end(String(word));
};
