// Local mock song library (Royalty-free Audio Links)
const songs = [
    {
        id: 1,
        title: "Synth Wave Retro",
        artist: "Retroworld Collective",
        img: "https://picsum.photos/300/300?random=1",
        src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3"
    },
    {
        id: 2,
        title: "Lo-Fi Study Session",
        artist: "Tokyo Dreamer",
        img: "https://picsum.photos/300/300?random=2",
        src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3"
    },
    {
        id: 3,
        title: "Chill Ambient Room",
        artist: "Atmosphere Project",
        img: "https://picsum.photos/300/300?random=3",
        src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3"
    },
    {
        id: 4,
        title: "Midnight Cruiser",
        artist: "Synth Rider",
        img: "https://picsum.photos/300/300?random=4",
        src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3"
    },
    {
        id: 5,
        title: "Acoustic Coffee Shop",
        artist: "Harpers & Co",
        img: "https://picsum.photos/300/300?random=5",
        src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3"
    }
];

// App States
let currentSongIndex = 0;
let isPlaying = false;
let audio = new Audio(songs[currentSongIndex].src);
audio.volume = 0.8;
let isMuted = false;
let prevVolume = 0.8;

// Select Dom elements
const playBtnMain = document.getElementById("play-btn-main");
const playIcon = playBtnMain.querySelector("i");
const prevBtn = document.getElementById("prev-btn");
const nextBtn = document.getElementById("next-btn");
const progressSlider = document.getElementById("progress-slider");
const currentTimeLabel = document.getElementById("current-time");
const totalTimeLabel = document.getElementById("total-time");
const volumeSlider = document.getElementById("volume-slider");
const muteBtn = document.getElementById("mute-btn");
const muteIcon = muteBtn.querySelector("i");

// Initialize Setup on Window Load
window.addEventListener("DOMContentLoaded", () => {
    setWelcomeMessage();
    renderCards();
    loadTrack(currentSongIndex);
});

// Calculate Time Greeting
function setWelcomeMessage() {
    const hours = new Date().getHours();
    let msg = "Good morning";
    if (hours >= 12 && hours < 18) {
        msg = "Good afternoon";
    } else if (hours >= 18) {
        msg = "Good evening";
    }
    document.getElementById("welcome-message").innerText = msg;
}

// Render Album Tracks Dynamically
function renderCards() {
    const cardGrid = document.getElementById("card-grid");
    cardGrid.innerHTML = "";
    
    songs.forEach((song, idx) => {
        const cardCol = document.createElement("div");
        cardCol.className = "col";
        cardCol.innerHTML = `
            <div class="spotify-card h-100" onclick="playSongById(${idx})">
                <img src="${song.img}" class="img-fluid mb-3" alt="${song.title}">
                <h6 class="fw-bold mb-1 text-truncate">${song.title}</h6>
                <p class="text-gray small text-truncate m-0">${song.artist}</p>
                <div class="play-btn">
                    <i class="fa-solid fa-play text-black fs-5"></i>
                </div>
            </div>
        `;
        cardGrid.appendChild(cardCol);
    });
}

// Track Loader Functions
function loadTrack(index) {
    currentSongIndex = index;
    const song = songs[currentSongIndex];
    
    // Stop ongoing track
    audio.pause();
    
    // Update active source
    audio.src = song.src;
    audio.load();
    
    // Set Footer UI elements
    document.getElementById("player-album-art").src = song.img;
    document.getElementById("player-track-title").innerText = song.title;
    document.getElementById("player-track-artist").innerText = song.artist;
    
    // Reset track position timers
    progressSlider.value = 0;
    currentTimeLabel.innerText = "0:00";
    totalTimeLabel.innerText = "0:00";
    
    // Update slider once metadata finishes indexing
    audio.addEventListener("loadedmetadata", () => {
        totalTimeLabel.innerText = formatTime(audio.duration);
    });
}

// Format Time in Minutes and Seconds
function formatTime(secs) {
    if (isNaN(secs)) return "0:00";
    const minutes = Math.floor(secs / 60);
    const seconds = Math.floor(secs % 60);
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
}

// Control Event Subscriptions
function togglePlay() {
    if (isPlaying) {
        audio.pause();
        isPlaying = false;
        playIcon.className = "fa-solid fa-play fs-5";
    } else {
        audio.play().catch(err => console.log("User interaction required prior to audio playback initialization.", err));
        isPlaying = true;
        playIcon.className = "fa-solid fa-pause fs-5";
    }
}

playBtnMain.addEventListener("click", togglePlay);

// Direct Song Assignment via Click Events
window.playSongById = function(index) {
    loadTrack(index);
    isPlaying = false; // ensure state is clear
    togglePlay(); // trigger standard state update & visual refresh
}

// Playback Steps Logic
nextBtn.addEventListener("click", () => {
    let targetIdx = currentSongIndex + 1;
    if (targetIdx >= songs.length) targetIdx = 0;
    playSongById(targetIdx);
});

prevBtn.addEventListener("click", () => {
    let targetIdx = currentSongIndex - 1;
    if (targetIdx < 0) targetIdx = songs.length - 1;
    playSongById(targetIdx);
});

// Stream Progression Event listener
audio.addEventListener("timeupdate", () => {
    if (!audio.duration) return;
    const progressPercent = (audio.currentTime / audio.duration) * 100;
    progressSlider.value = progressPercent;
    currentTimeLabel.innerText = formatTime(audio.currentTime);
});

// User seek tracking
progressSlider.addEventListener("input", (e) => {
    const targetSeekTime = (e.target.value / 100) * audio.duration;
    currentTimeLabel.innerText = formatTime(targetSeekTime);
});

progressSlider.addEventListener("change", (e) => {
    audio.currentTime = (e.target.value / 100) * audio.duration;
});

// Auto-advance track on end
audio.addEventListener("ended", () => {
    nextBtn.click();
});

// Volume adjustments logic
volumeSlider.addEventListener("input", (e) => {
    const vol = e.target.value / 100;
    audio.volume = vol;
    isMuted = vol === 0;
    updateVolumeIcon(vol);
});

function updateVolumeIcon(volValue) {
    if (volValue === 0) {
        muteIcon.className = "fa-solid fa-volume-xmark";
    } else if (volValue < 0.4) {
        muteIcon.className = "fa-solid fa-volume-low";
    } else {
        muteIcon.className = "fa-solid fa-volume-high";
    }
}

muteBtn.addEventListener("click", () => {
    if (isMuted) {
        audio.volume = prevVolume;
        volumeSlider.value = prevVolume * 100;
        isMuted = false;
        updateVolumeIcon(prevVolume);
    } else {
        prevVolume = audio.volume;
        audio.volume = 0;
        volumeSlider.value = 0;
        isMuted = true;
        updateVolumeIcon(0);
    }
});

// Like Button UI state toggle
const likeBtn = document.getElementById("like-btn");
likeBtn.addEventListener("click", () => {
    const icon = likeBtn.querySelector("i");
    if (icon.classList.contains("fa-regular")) {
        icon.className = "fa-solid fa-heart text-success";
    } else {
        icon.className = "fa-regular fa-heart";
    }
});

// Shuffle/Repeat button toggles (Visual feedback only)
const shuffleBtn = document.getElementById("shuffle-btn");
shuffleBtn.addEventListener("click", () => {
    shuffleBtn.classList.toggle("text-success");
    shuffleBtn.classList.toggle("text-gray");
});

const repeatBtn = document.getElementById("repeat-btn");
repeatBtn.addEventListener("click", () => {
    repeatBtn.classList.toggle("text-success");
    repeatBtn.classList.toggle("text-gray");
});