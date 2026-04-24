const { processGraphData } = require("../lib/processor");

function setCorsHeaders(res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
}

module.exports = (req, res) => {
  setCorsHeaders(res);

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed. Use POST." });
  }

  try {
    const body = req.body && typeof req.body === "object" ? req.body : {};
    const { data } = body;

    if (!Array.isArray(data)) {
      return res.status(400).json({ error: "data must be an array" });
    }

    return res.status(200).json(processGraphData(data));
  } catch (err) {
    console.error("bfhl handler error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
};
