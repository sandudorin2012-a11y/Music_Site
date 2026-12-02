
/* =========================================================
   VYBE — COMPLETE MUSIC PLAYER
   Fixed MP3 playback + music library + player controls
========================================================= */

"use strict";

/* =========================================================
   1. MUSIC LIBRARY
========================================================= */

const tracks = [
    {
        id: 1,
        title: "Midnight Motion",
        artist: "Nova",
        genre: "Hip-Hop",
        duration: "3:24",
        cover: "https://images.unsplash.com/photo-1519608487953-e999c86e7455?w=500",
        audio: "https://www.image2url.com/r2/default/audio/1795796647717-98b4323b-767a-4808-b701-3e78e27bf556.mp3"
    },
    {
        id: 2,
        title: "Neon Dreams",
        artist: "Luna",
        genre: "R&B",
        duration: "2:58",
        cover: "https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=500",
        audio: "https://www.image2url.com/r2/default/files/1795796830196-b99b30f8-0c18-4006-ac61-a39c422ec639.mp3"
    },
    {
        id: 3,
        title: "No Limits",
        artist: "Kairo",
        genre: "Trap",
        duration: "3:12",
        cover: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=500",
        audio: "https://www.image2url.com/r2/default/files/1795797377879-1efa31c5-a959-44c8-a246-96d101325ad4.mp3"
    },
    {
        id: 4,
        title: "After Hours",
        artist: "Mila Rose",
        genre: "R&B",
        duration: "3:41",
        cover: "https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=500",
        audio: "assets/audio/after-hours.mp3"
    },
    {
        id: 5,
        title: "Street Lights",
        artist: "Jett",
        genre: "Hip-Hop",
        duration: "2:47",
        cover: "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=500",
        audio: "https://www.image2url.com/r2/default/files/1795797899081-1d711bbb-931f-4e67-b448-516315f4510d.mp3"
    },
    {
        id: 6,
        title: "Cloud Nine",
        artist: "Ari",
        genre: "Rap",
        duration: "3:05",
        cover: "https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?w=500",
        audio: "assets/audio/cloud-nine.mp3"
    },
    {
        id: 7,
        title: "Electric Soul",
        artist: "Zay",
        genre: "Trap",
        duration: "3:30",
        cover: "https://images.unsplash.com/photo-1519681393784-d120267933ba?w=500",
        audio: "assets/audio/electric-soul.mp3"
    },
    {
        id: 8,
        title: "Golden",
        artist: "Skye",
        genre: "R&B",
        duration: "3:18",
        cover: "https://images.unsplash.com/photo-1500534623283-312aade485b7?w=500",
        audio: "assets/audio/golden.mp3"
    }
];

/* =========================================================
   2. APPLICATION STATE
========================================================= */

let library = [...tracks];

let currentTrackIndex = -1;
let currentGenre = "All";
let currentView = "home";

let likedTracks = new Set();
let playlists = {};

let isShuffle = false;
let isRepeat = false;

/* One shared audio player */
const audio = new Audio();

audio.volume = 0.7;
audio.preload = "metadata";

/* =========================================================
   3. INITIALISE AFTER HTML LOADS
========================================================= */

function initialiseVYBE() {

    /* DOM ELEMENTS */

    const searchInput = document.querySelector("#searchInput");
    const trackList = document.querySelector("#trackList");

    const playerTitle = document.querySelector("#playerTitle");
    const playerArtist = document.querySelector("#playerArtist");
    const playerCover = document.querySelector("#playerCover");

    const playButton = document.querySelector("#playButton");
    const nextButton = document.querySelector("#nextButton");
    const previousButton = document.querySelector("#previousButton");

    const progressBar = document.querySelector("#progressBar");
    const currentTimeDisplay = document.querySelector("#currentTime");
    const durationDisplay = document.querySelector("#duration");

    const volumeSlider = document.querySelector("#volumeSlider");
    const uploadInput = document.querySelector("#uploadInput");

    const playlistContainer = document.querySelector("#playlistList");

    const shuffleButton = document.querySelector("#shuffleButton");
    const repeatButton = document.querySelector("#repeatButton");

    const createPlaylistButton =
        document.querySelector("#createPlaylistButton");

    const addToPlaylistButton =
        document.querySelector("#addToPlaylistButton");

    /* =====================================================
       4. HELPER FUNCTIONS
    ===================================================== */

    function escapeHTML(value) {
        return String(value).replace(/[&<>"']/g, character => {
            const entities = {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#039;"
            };

            return entities[character];
        });
    }

    function formatTime(seconds) {
        if (!Number.isFinite(seconds)) {
            return "0:00";
        }

        const minutes = Math.floor(seconds / 60);
        const remaining = Math.floor(seconds % 60);

        return `${minutes}:${String(remaining).padStart(2, "0")}`;
    }

    function getCurrentTrack() {
        return library[currentTrackIndex] || null;
    }

    function showToast(message) {
        let toast = document.querySelector("#vybeToast");

        if (!toast) {
            toast = document.createElement("div");
            toast.id = "vybeToast";
            toast.className = "toast";
            document.body.appendChild(toast);
        }

        toast.textContent = message;
        toast.classList.add("show");

        clearTimeout(showToast.timer);

        showToast.timer = setTimeout(() => {
            toast.classList.remove("show");
        }, 3000);
    }

    /* =====================================================
       5. FILTER MUSIC
    ===================================================== */

    function getVisibleTracks() {
        let result = [...library];

        if (currentView === "liked") {
            result = result.filter(track =>
                likedTracks.has(track.id)
            );
        }

        else if (currentView.startsWith("playlist:")) {
            const name = currentView.substring(9);
            result = playlists[name] || [];
        }

        else if (currentGenre !== "All") {
            result = result.filter(track =>
                track.genre.toLowerCase() ===
                currentGenre.toLowerCase()
            );
        }

        const query = searchInput?.value.trim().toLowerCase();

        if (query) {
            result = result.filter(track =>
                track.title.toLowerCase().includes(query) ||
                track.artist.toLowerCase().includes(query) ||
                track.genre.toLowerCase().includes(query)
            );
        }

        return result;
    }

    /* =====================================================
       6. RENDER TRACK LIST
    ===================================================== */

    function renderTracks() {
        if (!trackList) return;

        const visibleTracks = getVisibleTracks();

        if (visibleTracks.length === 0) {
            trackList.innerHTML = `
                <div class="empty-state">
                    <h3>No music found</h3>
                    <p>Try searching for another song.</p>
                </div>
            `;
            return;
        }

        trackList.innerHTML = visibleTracks.map(track => {
            const index = library.indexOf(track);
            const isCurrent = index === currentTrackIndex;
            const isLiked = likedTracks.has(track.id);

            return `
                <div
                    class="track-row ${isCurrent ? "active-track" : ""}"
                    data-track-index="${index}"
                >
                    <div class="track-info">
                        <img
                            class="track-cover"
                            src="${escapeHTML(track.cover)}"
                            alt="${escapeHTML(track.title)}"
                        >

                        <div class="track-details">
                            <h4>${escapeHTML(track.title)}</h4>
                            <p>${escapeHTML(track.artist)}</p>
                        </div>
                    </div>

                    <span class="track-genre">
                        ${escapeHTML(track.genre)}
                    </span>

                    <span class="track-duration">
                        ${escapeHTML(track.duration)}
                    </span>

                    <button
                        class="like-button ${isLiked ? "liked" : ""}"
                        data-like-index="${index}"
                        aria-label="Toggle like"
                    >
                        ${isLiked ? "♥" : "♡"}
                    </button>

                    <button
                        class="track-play-button"
                        data-play-index="${index}"
                        aria-label="Play track"
                    >
                        ${isCurrent && !audio.paused ? "Ⅱ" : "▶"}
                    </button>
                </div>
            `;
        }).join("");
    }

    /* =====================================================
       7. UPDATE PLAYER DISPLAY
    ===================================================== */

    function updatePlayer() {
        const track = getCurrentTrack();

        if (!track) return;

        if (playerTitle) {
            playerTitle.textContent = track.title;
        }

        if (playerArtist) {
            playerArtist.textContent = track.artist;
        }

        if (playerCover) {
            playerCover.src = track.cover;
            playerCover.alt = track.title;
        }

        if (durationDisplay) {
            durationDisplay.textContent = track.duration;
        }

        updatePlayButton();
    }

    function updatePlayButton() {
        if (!playButton) return;

        playButton.textContent = audio.paused ? "▶" : "Ⅱ";

        playButton.setAttribute(
            "aria-label",
            audio.paused ? "Play" : "Pause"
        );
    }

    /* =====================================================
       8. PLAY TRACK
    ===================================================== */

    async function playTrack(index) {
        if (!Number.isInteger(index)) return;
        if (index < 0 || index >= library.length) return;

        const track = library[index];

        if (!track) return;

        if (!track.fileUrl && !track.audio) {
            showToast("This track has no audio file.");
            return;
        }

        currentTrackIndex = index;

        audio.pause();
        audio.currentTime = 0;

        audio.src = track.fileUrl || track.audio;

        updatePlayer();
        renderTracks();

        try {
            await audio.play();

            updatePlayButton();
            renderTracks();

            showToast(`Now playing: ${track.title}`);

        } catch (error) {
            updatePlayButton();

            console.error("VYBE playback error:", error);

            showToast(
                "Unable to play this MP3. Check its file path or URL."
            );
        }
    }

    /* =====================================================
       9. PLAY / PAUSE
    ===================================================== */

    function togglePlay() {
        if (currentTrackIndex === -1) {
            if (library.length > 0) {
                playTrack(0);
            }
            return;
        }

        if (audio.paused) {
            audio.play()
                .then(() => {
                    updatePlayButton();
                    renderTracks();
                })
                .catch(error => {
                    console.error(error);
                    showToast("Could not play this track.");
                });
        } else {
            audio.pause();
        }
    }

    /* =====================================================
       10. NEXT TRACK
    ===================================================== */

    function nextTrack() {
        if (library.length === 0) return;

        let nextIndex;

        if (isShuffle && library.length > 1) {
            do {
                nextIndex = Math.floor(
                    Math.random() * library.length
                );
            } while (nextIndex === currentTrackIndex);
        } else {
            nextIndex =
                (currentTrackIndex + 1) % library.length;
        }

        playTrack(nextIndex);
    }

    /* =====================================================
       11. PREVIOUS TRACK
    ===================================================== */

    function previousTrack() {
        if (library.length === 0) return;

        if (audio.currentTime > 3) {
            audio.currentTime = 0;
            return;
        }

        const previousIndex =
            (currentTrackIndex - 1 + library.length) %
            library.length;

        playTrack(previousIndex);
    }

    /* =====================================================
       12. PROGRESS BAR
    ===================================================== */

    function updateProgress() {
        const duration = audio.duration;
        const currentTime = audio.currentTime;

        if (progressBar) {
            if (Number.isFinite(duration) && duration > 0) {
                progressBar.value =
                    (currentTime / duration) * 100;
            } else {
                progressBar.value = 0;
            }
        }

        if (currentTimeDisplay) {
            currentTimeDisplay.textContent =
                formatTime(currentTime);
        }

        if (durationDisplay && Number.isFinite(duration)) {
            durationDisplay.textContent =
                formatTime(duration);
        }
    }

    if (progressBar) {
        progressBar.addEventListener("input", () => {
            if (
                Number.isFinite(audio.duration) &&
                audio.duration > 0
            ) {
                audio.currentTime =
                    (Number(progressBar.value) / 100) *
                    audio.duration;
            }
        });
    }

    /* =====================================================
       13. LIKE SONGS
    ===================================================== */

    function toggleLike(index) {
        const track = library[index];

        if (!track) return;

        if (likedTracks.has(track.id)) {
            likedTracks.delete(track.id);
            showToast("Removed from liked songs");
        } else {
            likedTracks.add(track.id);
            showToast("Added to liked songs ♥");
        }

        renderTracks();
    }

    /* =====================================================
       14. GENRE FILTERING
    ===================================================== */

    function filterGenre(genre) {
        currentGenre = genre;
        currentView = "home";

        document.querySelectorAll("[data-genre]").forEach(button => {
            button.classList.toggle(
                "active",
                button.dataset.genre === genre
            );
        });

        renderTracks();
    }

    document.querySelectorAll("[data-genre]").forEach(button => {
        button.addEventListener("click", () => {
            filterGenre(button.dataset.genre);
        });
    });

    /* =====================================================
       15. SEARCH
    ===================================================== */

    if (searchInput) {
        searchInput.addEventListener("input", renderTracks);
    }

    /* =====================================================
       16. PLAYLISTS
    ===================================================== */

    function createPlaylist() {
        const name = prompt("Enter your playlist name:");

        if (!name || !name.trim()) return;

        const cleanName = name.trim();

        if (playlists[cleanName]) {
            showToast("This playlist already exists.");
            return;
        }

        playlists[cleanName] = [];

        renderPlaylists();

        showToast(`Created playlist: ${cleanName}`);
    }

    function renderPlaylists() {
        if (!playlistContainer) return;

        const names = Object.keys(playlists);

        if (names.length === 0) {
            playlistContainer.innerHTML = `
                <p class="empty-playlists">
                    Your playlists will appear here.
                </p>
            `;
            return;
        }

        playlistContainer.innerHTML = names.map(name => `
            <button
                class="playlist-item"
                data-playlist-name="${escapeHTML(name)}"
            >
                ♫ ${escapeHTML(name)}
            </button>
        `).join("");
    }

    function openPlaylist(name) {
        if (!playlists[name]) return;

        currentView = `playlist:${name}`;
        currentGenre = "All";

        renderTracks();
    }

    function addCurrentTrackToPlaylist(name) {
        const track = getCurrentTrack();

        if (!track || !playlists[name]) return;

        if (playlists[name].some(item => item.id === track.id)) {
            showToast("Song already exists in this playlist.");
            return;
        }

        playlists[name].push(track);

        showToast(`Added to ${name}`);
    }

    /* =====================================================
       17. LOCAL MP3 UPLOADS
    ===================================================== */

    function handleUploads(files) {
        Array.from(files).forEach(file => {
            if (
                !file.type.startsWith("audio/") &&
                !file.name.toLowerCase().endsWith(".mp3")
            ) {
                showToast(`${file.name} is not an audio file.`);
                return;
            }

            const objectUrl = URL.createObjectURL(file);

            const newTrack = {
                id: Date.now() + Math.random(),
                title: file.name.replace(/\.[^/.]+$/, ""),
                artist: "Your Upload",
                genre: "Uploaded",
                duration: "Loading...",
                cover: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=500",
                audio: "",
                fileUrl: objectUrl
            };

            library.push(newTrack);

            const metadataAudio = new Audio();

            metadataAudio.src = objectUrl;

            metadataAudio.addEventListener(
                "loadedmetadata",
                () => {
                    newTrack.duration =
                        formatTime(metadataAudio.duration);

                    renderTracks();
                },
                { once: true }
            );

            metadataAudio.addEventListener("error", () => {
                newTrack.duration = "Unknown";
                renderTracks();
            }, { once: true });

            renderTracks();

            showToast(`Added ${newTrack.title}`);
        });
    }

    if (uploadInput) {
        uploadInput.addEventListener("change", event => {
            handleUploads(event.target.files);
            event.target.value = "";
        });
    }

    /* =====================================================
       18. VOLUME
    ===================================================== */

    if (volumeSlider) {
        volumeSlider.value = audio.volume * 100;

        volumeSlider.addEventListener("input", event => {
            audio.volume =
                Number(event.target.value) / 100;
        });
    }

    /* =====================================================
       19. SHUFFLE
    ===================================================== */

    if (shuffleButton) {
        shuffleButton.addEventListener("click", () => {
            isShuffle = !isShuffle;

            shuffleButton.classList.toggle("active", isShuffle);

            showToast(
                isShuffle ? "Shuffle enabled" : "Shuffle disabled"
            );
        });
    }

    /* =====================================================
       20. REPEAT
    ===================================================== */

    if (repeatButton) {
        repeatButton.addEventListener("click", () => {
            isRepeat = !isRepeat;

            repeatButton.classList.toggle("active", isRepeat);

            showToast(
                isRepeat ? "Repeat enabled" : "Repeat disabled"
            );
        });
    }

    /* =====================================================
       21. AUDIO EVENTS
    ===================================================== */

    audio.addEventListener("timeupdate", updateProgress);

    audio.addEventListener("loadedmetadata", () => {
        const track = getCurrentTrack();

        if (track) {
            track.duration = formatTime(audio.duration);
        }

        updateProgress();
        renderTracks();
    });

    audio.addEventListener("play", () => {
        updatePlayButton();
        renderTracks();
    });

    audio.addEventListener("pause", () => {
        updatePlayButton();
        renderTracks();
    });

    audio.addEventListener("ended", () => {
        if (isRepeat) {
            audio.currentTime = 0;

            audio.play().catch(error => {
                console.error(error);
            });
        } else {
            nextTrack();
        }
    });

    audio.addEventListener("error", () => {
        updatePlayButton();

        console.error(
            "VYBE could not load:",
            audio.currentSrc,
            audio.error
        );

        showToast(
            "MP3 failed to load. Check the file path or hosting URL."
        );
    });

    /* =====================================================
       22. PLAYER BUTTONS
    ===================================================== */

    if (playButton) {
        playButton.addEventListener("click", togglePlay);
    }

    if (nextButton) {
        nextButton.addEventListener("click", nextTrack);
    }

    if (previousButton) {
        previousButton.addEventListener("click", previousTrack);
    }

    /* =====================================================
       23. TRACK LIST BUTTONS
    ===================================================== */

    document.addEventListener("click", event => {
        const target = event.target;

        if (!(target instanceof Element)) return;

        const playControl = target.closest("[data-play-index]");

        if (playControl) {
            const index = Number(playControl.dataset.playIndex);

            if (
                index === currentTrackIndex &&
                !audio.paused
            ) {
                audio.pause();
            } else {
                playTrack(index);
            }

            return;
        }

        const likeControl = target.closest("[data-like-index]");

        if (likeControl) {
            toggleLike(
                Number(likeControl.dataset.likeIndex)
            );
            return;
        }

        const playlistControl =
            target.closest("[data-playlist-name]");

        if (playlistControl) {
            openPlaylist(
                playlistControl.dataset.playlistName
            );
            return;
        }

        const trackRow = target.closest("[data-track-index]");

        if (trackRow) {
            playTrack(
                Number(trackRow.dataset.trackIndex)
            );
        }
    });

    /* =====================================================
       24. NAVIGATION
    ===================================================== */

    document.querySelectorAll("[data-view]").forEach(button => {
        button.addEventListener("click", () => {
            currentView = button.dataset.view;
            currentGenre = "All";

            document.querySelectorAll("[data-view]").forEach(item => {
                item.classList.toggle("active", item === button);
            });

            renderTracks();
        });
    });

    /* =====================================================
       25. PLAYLIST BUTTONS
    ===================================================== */

    if (createPlaylistButton) {
        createPlaylistButton.addEventListener(
            "click",
            createPlaylist
        );
    }

    if (addToPlaylistButton) {
        addToPlaylistButton.addEventListener("click", () => {
            const names = Object.keys(playlists);

            if (names.length === 0) {
                showToast("Create a playlist first.");
                return;
            }

            const name = prompt(
                "Choose a playlist:\n" + names.join("\n")
            );

            if (name && playlists[name]) {
                addCurrentTrackToPlaylist(name);
            }
        });
    }

    /* =====================================================
       26. START VYBE
    ===================================================== */

    renderTracks();
    renderPlaylists();

    if (playerTitle) {
        playerTitle.textContent = "Select a track";
    }

    if (playerArtist) {
        playerArtist.textContent = "Discover your sound";
    }

    if (progressBar) {
        progressBar.value = 0;
    }

    updatePlayButton();

    console.log("VYBE successfully initialised!");
}

/* =========================================================
   27. START WHEN THE DOCUMENT IS READY
========================================================= */

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initialiseVYBE);
} else {
    initialiseVYBE();
}
