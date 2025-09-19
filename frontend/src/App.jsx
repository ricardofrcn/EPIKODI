import React, { useState, useEffect } from "react";

export default function App() {
  const [topArtists, setTopArtists] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState(null);
  const [currentTrack, setCurrentTrack] = useState(null);
  const [isSearchMode, setIsSearchMode] = useState(false);

  useEffect(() => {
    fetch("/api/top-artists")
      .then(r => r.json())
      .then(setTopArtists)
      .catch(console.error);
  }, []);

  async function handleSearch() {
    if (!searchQuery.trim()) return;
    
    try {
      const res = await fetch(`/api/artist?q=${encodeURIComponent(searchQuery)}`);
      const data = await res.json();
      setSearchResults(data);
      setIsSearchMode(true);
    } catch (error) {
      console.error("Search failed:", error);
    }
  }

  function handleBackToHome() {
    setIsSearchMode(false);
    setSearchResults(null);
    setSearchQuery("");
    setCurrentTrack(null);
  }

  function playTrack(track) {
    setCurrentTrack(track);
  }

  return (
    <div style={{ 
      minHeight: "100vh", 
      backgroundColor: "#121212", 
      color: "#fff", 
      fontFamily: "system-ui, -apple-system, sans-serif"
    }}>
      <header style={{ 
        padding: "1rem 2rem", 
        backgroundColor: "#1db954", 
        display: "flex", 
        alignItems: "center", 
        justifyContent: "space-between"
      }}>
        <h1 style={{ margin: 0, fontSize: "1.8rem" }}>
          {isSearchMode ? (
            <button 
              onClick={handleBackToHome}
              style={{ 
                background: "none", 
                border: "none", 
                color: "#fff", 
                fontSize: "1.8rem",
                cursor: "pointer",
                padding: 0
              }}
            >
              ← EpiKodi Music
            </button>
          ) : (
            "EpiKodi Music"
          )}
        </h1>
        
        {/* Search Bar */}
        <div style={{ display: "flex", gap: "0.5rem" }}>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            placeholder="Search for artists..."
            style={{
              padding: "0.5rem 1rem",
              borderRadius: "20px",
              border: "none",
              minWidth: "300px",
              backgroundColor: "#fff",
              color: "#000"
            }}
          />
          <button 
            onClick={handleSearch}
            style={{
              padding: "0.5rem 1rem",
              borderRadius: "20px",
              border: "none",
              backgroundColor: "#000",
              color: "#fff",
              cursor: "pointer"
            }}
          >
            Search
          </button>
        </div>
      </header>

      <main style={{ padding: "2rem" }}>
        {!isSearchMode ? (
          <div>
            <h2 style={{ fontSize: "2rem", marginBottom: "1.5rem" }}>
              Top Artists Right Now
            </h2>
            
            {topArtists.length > 0 ? (
              <div style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
                gap: "1.5rem"
              }}>
                {topArtists.map(artist => (
                  <div 
                    key={artist.name}
                    onClick={() => {
                      setSearchQuery(artist.name);
                      handleSearch();
                    }}
                    style={{
                      backgroundColor: "#282828",
                      borderRadius: "8px",
                      padding: "1rem",
                      cursor: "pointer",
                      transition: "all 0.3s ease",
                      textAlign: "center"
                    }}
                    onMouseEnter={(e) => {
                      e.target.style.backgroundColor = "#404040";
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.backgroundColor = "#282828";
                    }}
                  >
                    {artist.image && (
                      <img 
                        src={artist.image} 
                        alt={artist.name}
                        style={{
                          width: "150px",
                          height: "150px",
                          borderRadius: "50%",
                          objectFit: "cover",
                          marginBottom: "1rem"
                        }}
                      />
                    )}
                    <h3 style={{ margin: 0, fontSize: "1.1rem" }}>
                      {artist.name}
                    </h3>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ textAlign: "center", padding: "3rem" }}>
                <p>Loading top artists...</p>
              </div>
            )}
          </div>
        ) : (
          <div>
            {searchResults && (
              <div>
                <div style={{ 
                  display: "flex", 
                  alignItems: "center", 
                  marginBottom: "2rem",
                  padding: "1rem",
                  backgroundColor: "#282828",
                  borderRadius: "8px"
                }}>
                  {searchResults.artist.image && (
                    <img 
                      src={searchResults.artist.image} 
                      alt={searchResults.artist.name}
                      style={{
                        width: "120px",
                        height: "120px",
                        borderRadius: "50%",
                        objectFit: "cover",
                        marginRight: "2rem"
                      }}
                    />
                  )}
                  <div>
                    <h2 style={{ margin: 0, fontSize: "2.5rem" }}>
                      {searchResults.artist.name}
                    </h2>
                    <p style={{ color: "#b3b3b3", margin: "0.5rem 0" }}>Artist</p>
                  </div>
                </div>

                <h3 style={{ fontSize: "1.5rem", marginBottom: "1rem" }}>
                  Top Tracks
                </h3>

                <div style={{ backgroundColor: "#282828", borderRadius: "8px" }}>
                  {searchResults.tracks.map((track, index) => (
                    <div 
                      key={track.id || track.name}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        padding: "1rem",
                        borderBottom: index < searchResults.tracks.length - 1 ? "1px solid #404040" : "none",
                        cursor: track.preview_url ? "pointer" : "default",
                        transition: "backgroundColor 0.3s ease"
                      }}
                      onMouseEnter={(e) => {
                        if (track.preview_url) {
                          e.target.style.backgroundColor = "#404040";
                        }
                      }}
                      onMouseLeave={(e) => {
                        e.target.style.backgroundColor = "transparent";
                      }}
                      onClick={() => track.preview_url && playTrack(track)}
                    >
                      <div style={{ 
                        marginRight: "1rem", 
                        color: "#b3b3b3", 
                        minWidth: "20px",
                        textAlign: "center"
                      }}>
                        {index + 1}
                      </div>
                      
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: "500", marginBottom: "0.2rem" }}>
                          {track.name}
                        </div>
                        {track.album && (
                          <div style={{ color: "#b3b3b3", fontSize: "0.9rem" }}>
                            {track.album}
                          </div>
                        )}
                      </div>

                      {track.preview_url && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            playTrack(track);
                          }}
                          style={{
                            backgroundColor: "#1db954",
                            border: "none",
                            borderRadius: "50%",
                            width: "40px",
                            height: "40px",
                            color: "#fff",
                            cursor: "pointer",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center"
                          }}
                        >
                          ▶
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {currentTrack && (
        <div style={{
          position: "fixed",
          bottom: 0,
          left: 0,
          right: 0,
          backgroundColor: "#181818",
          borderTop: "1px solid #404040",
          padding: "1rem 2rem",
          display: "flex",
          alignItems: "center",
          gap: "1rem"
        }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: "500" }}>{currentTrack.name}</div>
            <div style={{ color: "#b3b3b3", fontSize: "0.9rem" }}>
              {searchResults?.artist.name}
            </div>
          </div>
          
          <audio 
            controls 
            autoPlay 
            src={currentTrack.preview_url}
            style={{ 
              flex: 2,
              backgroundColor: "#404040",
              borderRadius: "4px"
            }}
          />
          
          <button
            onClick={() => setCurrentTrack(null)}
            style={{
              backgroundColor: "transparent",
              border: "1px solid #404040",
              borderRadius: "4px",
              color: "#fff",
              padding: "0.5rem",
              cursor: "pointer"
            }}
          >
            Close
          </button>
        </div>
      )}
    </div>
  );
}
