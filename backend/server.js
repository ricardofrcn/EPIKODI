import express from "express";
import fetch from "node-fetch";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();
const app = express();
app.use(cors());

const PORT = process.env.PORT || 4000;

app.get("/api/top-artists", async (req, res) => {
  const apiKey = process.env.LASTFM_KEY;
  
  if (!apiKey) {
    return res.status(500).json({ error: "Missing Last.fm API key" });
  }

  try {
    const r = await fetch(
      `http://ws.audioscrobbler.com/2.0/?method=chart.gettopartists&api_key=${apiKey}&format=json&limit=10`
    );
    const data = await r.json();
    
    if (data.error) {
      return res.status(400).json({ error: data.message });
    }

    res.json(
      data.artists.artist.map(a => ({
        name: a.name,
        image: a.image.find(img => img.size === "large")?.["#text"] || 
               a.image.pop()?.["#text"] || 
               "https://via.placeholder.com/150"
      }))
    );
  } catch (err) {
    console.error("Error fetching top artists:", err);
    res.status(500).json({ error: "Failed to fetch top artists" });
  }
});

app.get("/api/artist", async (req, res) => {
  const q = req.query.q;
  const apiKey = process.env.LASTFM_KEY;
  
  if (!apiKey) {
    return res.status(500).json({ error: "Missing Last.fm API key" });
  }

  if (!q) {
    return res.status(400).json({ error: "Missing artist query" });
  }

  try {
    const artistRes = await fetch(
      `http://ws.audioscrobbler.com/2.0/?method=artist.getinfo&artist=${encodeURIComponent(q)}&api_key=${apiKey}&format=json`
    );
    const artistData = await artistRes.json();

    if (artistData.error) {
      return res.status(404).json({ error: "Artist not found" });
    }

    const tracksRes = await fetch(
      `http://ws.audioscrobbler.com/2.0/?method=artist.gettoptracks&artist=${encodeURIComponent(q)}&api_key=${apiKey}&format=json&limit=10`
    );
    const tracksData = await tracksRes.json();

    if (tracksData.error) {
      return res.status(404).json({ error: "Tracks not found" });
    }

    res.json({
      artist: {
        name: artistData.artist.name,
        image: artistData.artist.image.find(img => img.size === "large")?.["#text"] || 
               artistData.artist.image.pop()?.["#text"] || 
               "https://via.placeholder.com/150",
      },
      tracks: tracksData.toptracks.track.map(t => ({
        id: t.mbid || t.name,
        name: t.name,
        album: t.album ? t.album.title : "Unknown Album",
        preview_url: null
      }))
    });
  } catch (err) {
    console.error("Error fetching artist:", err);
    res.status(500).json({ error: "API error" });
  }
});

app.listen(PORT, () =>
  console.log(`EpiKodi-Music backend running http://localhost:${PORT}`)
);