// IIFE: app.js already owns global names such as `grid`; escapeHTML comes from there.
(() => {
  const grid = document.querySelector("#episodeGrid");
  const status = document.querySelector("#archiveStatus");
  const search = document.querySelector("#episodeSearch");
  const dialog = document.querySelector("#episodeDialog");
  const detail = document.querySelector("#episodeDetail");
  let episodes = [];

  const dateFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  const formatDate = (isoDate) => dateFormat.format(new Date(`${isoDate}T00:00:00Z`));
  const trackCount = (episode) => `${episode.tracks.length} ${episode.tracks.length === 1 ? "track" : "tracks"}`;

  function isEpisode(item) {
    return /^\d{4}-\d{2}-\d{2}$/.test(item?.date)
      && !Number.isNaN(Date.parse(item.date))
      && Array.isArray(item.tracks)
      && item.tracks.length > 0
      && item.tracks.every((track) => typeof track === "string");
  }

  function showStatus(message) {
    status.textContent = message;
    status.hidden = !message;
  }

  function render() {
    const query = search.value.trim().toLowerCase();
    const visible = episodes.filter((episode) =>
      [episode.date, formatDate(episode.date), ...episode.tracks].join("\n").toLowerCase().includes(query)
    );
    grid.innerHTML = visible.map((episode) => `
      <button type="button" class="episode-card" data-date="${episode.date}">
        <strong>${formatDate(episode.date)}</strong>
        <span>${trackCount(episode)}</span>
      </button>`).join("");
    if (!episodes.length) showStatus("No shows have been published yet.");
    else showStatus(visible.length ? "" : "No shows match your search.");
  }

  function openEpisode(date) {
    const episode = episodes.find((item) => item.date === date);
    if (!episode) return;
    detail.innerHTML = `
      <p class="section-kicker">Blue Dimension · ${trackCount(episode)}</p>
      <h2 id="episodeTitle">${formatDate(episode.date)}</h2>
      <ol class="track-list">${episode.tracks.map((track) => `<li>${escapeHTML(track)}</li>`).join("")}</ol>
      <p class="demo-note">From the Rekordbox history: playing order only, no start times. Vinyl and very short plays may be missing.</p>
    `;
    dialog.showModal();
  }

  async function load() {
    try {
      const response = await fetch("archive.json", { cache: "no-cache" });
      if (!response.ok) throw new Error(`archive.json returned ${response.status}`);
      const data = await response.json();
      if (!Array.isArray(data.episodes)) throw new Error("archive.json has no episodes list");
      episodes = data.episodes.filter(isEpisode).sort((a, b) => b.date.localeCompare(a.date));
      if (episodes.length !== data.episodes.length) console.warn("Skipped invalid entries in archive.json.");
      search.disabled = false;
      render();
    } catch (error) {
      console.error("The archive could not be loaded.", error);
      showStatus("The archive could not be loaded. Please try again later.");
    }
  }

  grid.addEventListener("click", (event) => {
    const card = event.target.closest(".episode-card");
    if (card) openEpisode(card.dataset.date);
  });
  search.addEventListener("input", render);

  load();
})();
