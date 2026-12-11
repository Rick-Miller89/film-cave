export default async function handler(req, res) {
  // Only allow GET requests
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  // Get search parameters from the request
  const { s, t } = req.query;

  const searchTerm = typeof s === "string" ? s.trim() : "";
  const movieTitle = typeof t === "string" ? t.trim() : "";

  if (!searchTerm && !movieTitle) {
    return res.status(400).json({ error: "Missing movie search term" });
  }

  // Retrieve the private API key
  const apiKey = process.env.OMDB_API_KEY;

  if (!apiKey) {
    return res.status(500).json({ error: "API key not configured" });
  }

  // Build the OMDb request
  const params = new URLSearchParams({
    apikey: apiKey,
  });

  if (searchTerm) {
    params.set("s", searchTerm);
    params.set("type", "movie");
  } else {
    params.set("t", movieTitle);
  }

  try {
    const response = await fetch(
      `https://www.omdbapi.com/?${params.toString()}`,
    );

    const data = await response.json();

    return res.status(response.ok ? 200 : response.status).json(data);
  } catch (error) {
    return res.status(502).json({ error: "Unable to reach OMDb" });
  }
}
