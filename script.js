(function () {
  const STORAGE_KEY = "holiVisitors";
  const NAME_KEY = "currentUserName";
  const SONGS_KEY = "holiSongs";

  const overlay = document.getElementById("overlay");
  const nameInput = document.getElementById("userNameInput");
  const submitBtn = document.getElementById("submitNameBtn");
  const mainGreeting = document.getElementById("mainGreeting");
  const personalMessage = document.getElementById("personalMessage");
  const visitorListDiv = document.getElementById("visitorList");
  const moreWishesBtn = document.getElementById("moreWishesBtn");
  const songNameInput = document.getElementById("songNameInput");
  const artistInput = document.getElementById("artistInput");
  const linkInput = document.getElementById("linkInput");
  const addSongBtn = document.getElementById("addSongBtn");
  const playlistContainer = document.getElementById("playlistContainer");

  // Music player elements (main)
  const holiPlayer = document.getElementById("holiPlayer");
  const playPauseBtn = document.getElementById("playPauseBtn");
  const playerPlayIcon = document.getElementById("playerPlayIcon");
  const prevTrackBtn = document.getElementById("prevTrackBtn");
  const nextTrackBtn = document.getElementById("nextTrackBtn");
  const currentTrackName = document.getElementById("currentTrackName");
  const trackCount = document.getElementById("trackCount");
  const seekSlider = document.getElementById("seekSlider");
  const currentTimeSpan = document.getElementById("currentTime");
  const durationTimeSpan = document.getElementById("durationTime");

  // Hidden community player
  const communityPlayer = document.getElementById("communityPlayer");

  // Admin's pre‑loaded MP3 tracks (Holi Beat Player)
  const trackList = [
    { name: "Balam Pichkari", src: "https://res.cloudinary.com/dqjsgzvdu/video/upload/v1772546014/balam_pichkari_sqcs2q.mp3" },
    { name: "Holi Mashup",  src: "https://res.cloudinary.com/dqjsgzvdu/video/upload/v1772546017/Holi_Mashup_l01sej.mp3"},
    { name: "Holi Ke Din", src: "https://res.cloudinary.com/dqjsgzvdu/video/upload/v1772546020/Holi_Ke_Din_z42sws.mp3" },
    { name: "Panwadi", src: "https://res.cloudinary.com/dqjsgzvdu/video/upload/v1772546017/Panwadi_gbkasb.mp3"},
    { name: "Rang Barse", src: "https://res.cloudinary.com/dqjsgzvdu/video/upload/v1772546024/rang_barse_ptel0w.mp3" },
    { name: "Jai Jai Shivshankar", src: "https://res.cloudinary.com/dqjsgzvdu/video/upload/v1772546012/Jai_Jai_Shivshankar_wlju6d.mp3" },
    { name: "Hori Khele Raghuveera",  src: "https://res.cloudinary.com/dqjsgzvdu/video/upload/v1772546023/Hori_Khele_Raghuveera_uomskx.mp3"},
    { name: "Badri Ki Dulhania",  src: "https://res.cloudinary.com/dqjsgzvdu/video/upload/v1772546012/Badri_Ki_Dulhania_np4eep.mp3"},
    { name: "Holi Mashup 2026",  src: "https://res.cloudinary.com/dqjsgzvdu/video/upload/v1772546021/Holi_Mashup_2026_xlzi1s.mp3"}
  ];
  let currentTrackIndex = 0;
  let isPlayerPlaying = false;
  let seeking = false;

  // ---------- Visitor functions ----------
  function getVisitors() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (e) {
      return [];
    }
  }

  function saveVisitors(visitors) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(visitors));
  }

  function addVisitor(name) {
    if (!name || name.trim() === "") return;
    name = name.trim();
    let visitors = getVisitors();
    visitors = visitors.filter((v) => v.toLowerCase() !== name.toLowerCase());
    visitors.unshift(name);
    if (visitors.length > 10) visitors.pop();
    saveVisitors(visitors);
    renderVisitorLog();
  }

  function renderVisitorLog() {
    const visitors = getVisitors();
    if (visitors.length === 0) {
      visitorListDiv.innerHTML = '<span class="log-item">✨ Be the first!</span>';
      return;
    }
    visitorListDiv.innerHTML = visitors
      .map(
        (name) =>
          `<span class="log-item"><i class="fas fa-splotch text-xs mr-1 text-pink-500"></i>${name}</span>`
      )
      .join("");
  }

  // ---------- Greetings ----------
  function updateGreetings(name) {
    if (!name) {
      mainGreeting.textContent = "Happy Holi!";
      personalMessage.textContent = "May your life be as colorful as your smile!";
      return;
    }
    mainGreeting.textContent = `Happy Holi, ${name}!`;
    personalMessage.textContent = `May your life be as colorful as your smile, ${name}!`;
  }

  function handleNameSubmit() {
    const name = nameInput.value.trim();
    if (name === "") {
      alert("Please enter a name to splash colors!");
      return;
    }
    localStorage.setItem(NAME_KEY, name);
    updateGreetings(name);
    addVisitor(name);
    overlay.style.display = "none";
    if (holiPlayer.paused) {
      loadTrack(currentTrackIndex);
      holiPlayer.play().then(() => {
        isPlayerPlaying = true;
        playerPlayIcon.className = "fas fa-pause";
      }).catch(() => {});
    }
  }

  const previousName = localStorage.getItem(NAME_KEY);
  if (previousName) {
    nameInput.value = previousName;
    updateGreetings(previousName);
  }

  submitBtn.addEventListener("click", handleNameSubmit);
  nameInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") handleNameSubmit();
  });

  // ---------- More wishes ----------
  const wishes = [
    "Wishing you a Holi filled with sweet moments and colorful memories!",
    "May your life be as bright and vibrant as the colors of Holi!",
    "Let's paint the town with joy and laughter this Holi!",
    "May the festival of colors bring you closer to your loved ones.",
    "Have a safe and happy Holi – drench yourself in love!",
    "May your heart be as colorful as a rainbow this Holi!",
    "Here's to a Holi that's as fun and energetic as you are!"
  ];

  moreWishesBtn.addEventListener("click", () => {
    const currentName = localStorage.getItem(NAME_KEY) || "Friend";
    const randomWish = wishes[Math.floor(Math.random() * wishes.length)];
    personalMessage.textContent = randomWish.replace("Holi", `Holi, ${currentName}`);
  });

  // ---------- Rain animation ----------
  const rainContainer = document.getElementById("rainContainer");
  function generateRaindrops(count = 40) {
    for (let i = 0; i < count; i++) {
      const drop = document.createElement("div");
      drop.classList.add("raindrop");
      const size = Math.random() * 15 + 5;
      drop.style.width = size * 0.5 + "px";
      drop.style.height = size * 1.5 + "px";
      drop.style.left = Math.random() * 100 + "%";
      drop.style.animationDuration = Math.random() * 2 + 2 + "s";
      drop.style.animationDelay = Math.random() * 5 + "s";
      drop.style.background = `linear-gradient(45deg, hsl(${Math.random() * 360}, 80%, 70%), hsl(${Math.random() * 360}, 80%, 60%))`;
      drop.style.opacity = Math.random() * 0.5 + 0.2;
      rainContainer.appendChild(drop);
    }
  }
  generateRaindrops(60);

  // ---------- Certificate download using PNG template ----------
  function downloadCertificate(name) {
  const templateImage = new Image();
  templateImage.src = "https://res.cloudinary.com/dqjsgzvdu/image/upload/v1772546017/certificate-template_mitpww.png"; // ensure correct path
  templateImage.crossOrigin = "Anonymous";

  templateImage.onload = function () {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");

    canvas.width = templateImage.width;
    canvas.height = templateImage.height;

    
    ctx.drawImage(templateImage, 0, 0);

    
    ctx.font = `bold ${Math.round(canvas.width * 0.099)}px 'Fredoka', 'Poppins', Arial, sans-serif`; // साइज़ बढ़ा दिया
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    const x1 = canvas.width / 2;
    const y1 = canvas.height * 0.64; 

    ctx.fillText(name.toUpperCase(), x1, y1);

    ctx.font = `bold ${Math.round(canvas.width * 0.022)}px 'Fredoka', 'Poppins', Arial, sans-serif`;
    ctx.fillStyle = "#ffffff"; 
    ctx.textAlign = "left";    

  
    const x2 = canvas.width * 0.34;   
    const y2 = canvas.height * 0.87;  

    ctx.fillText(name.toUpperCase(), x2, y2); 

    // Download PNG
    const link = document.createElement("a");
    link.download = `Holi_Certificate_${name}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  templateImage.onerror = function () {
    alert("Certificate template could not be loaded. Please check that 'certificate-template.png' exists in the website folder.");
  };
}
  // ---------- One‑time certificate per user ----------
  function giveCertificateIfFirstTime(user) {
    const flagKey = `certGiven_${user}`;
    if (!localStorage.getItem(flagKey)) {
      downloadCertificate(user);
      localStorage.setItem(flagKey, "true");
    }
  }

  // ---------- Song storage (community playlist) ----------
  function getSongs() {
    try {
      const stored = localStorage.getItem(SONGS_KEY);
      return stored ? JSON.parse(stored) : [
        { name: "Holi Mashup", artist: "Unknown", link: "https://youtu.be/05WCGAWvsKM", addedBy: "System" },
        { name: "Holi Mashup 2026", artist: "Unknown", link: "https://youtu.be/sb8HfwgPjQk", addedBy: "System" }
      ];
    } catch (e) {
      return [];
    }
  }

  function saveSongs(songs) {
    localStorage.setItem(SONGS_KEY, JSON.stringify(songs));
  }

  function addSong(song) {
    const songs = getSongs();
    songs.push(song);
    saveSongs(songs);
    renderPlaylist();
  }

  // Helper to check if a link is a YouTube URL
  function isYouTubeLink(link) {
    return link.includes("youtu.be") || link.includes("youtube.com");
  }

  // ---------- Render community playlist ----------
  function renderPlaylist() {
    const songs = getSongs();
    if (songs.length === 0) {
      playlistContainer.innerHTML = '<p class="text-pink-600 italic">No songs yet. Be the first to add one!</p>';
      return;
    }
    playlistContainer.innerHTML = songs.map((song, index) => {
      const artist = song.artist || "Unknown";
      const isYouTube = isYouTubeLink(song.link);
      return `<div class="flex items-center justify-between bg-white/30 backdrop-blur-sm p-2 rounded-xl">
        <div class="flex-1 min-w-0">
          <p class="font-semibold text-pink-800 truncate">${song.name} – ${artist}</p>
          <p class="text-xs text-pink-600">added by ${song.addedBy}</p>
        </div>
        ${isYouTube 
          ? `<a href="${song.link}" target="_blank" rel="noopener noreferrer" class="ml-2 bg-pink-400 hover:bg-pink-500 text-white p-2 rounded-full w-10 h-10 flex items-center justify-center flex-shrink-0"><i class="fas fa-play"></i></a>`
          : `<button data-src="${song.link}" class="play-community ml-2 bg-pink-400 hover:bg-pink-500 text-white p-2 rounded-full w-10 h-10 flex items-center justify-center flex-shrink-0"><i class="fas fa-play"></i></button>`
        }
      </div>`;
    }).join('');

    document.querySelectorAll('.play-community').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const src = e.currentTarget.dataset.src;
        if (isPlayerPlaying) {
          holiPlayer.pause();
          isPlayerPlaying = false;
          playerPlayIcon.className = "fas fa-play";
        }
        communityPlayer.src = src;
        communityPlayer.play().catch(err => alert("Could not play this file. Make sure the MP3 exists."));
      });
    });
  }

  // ---------- Add user song + one‑time certificate (FIXED) ----------
  addSongBtn.addEventListener("click", () => {
    // ✅ Fix #1: Ensure user has entered a name
    const currentUser = localStorage.getItem(NAME_KEY);
    if (!currentUser) {
      alert("Please enter your name first (from the welcome popup) before adding a song!");
      return;
    }

    const song = songNameInput.value.trim();
    const link = linkInput.value.trim();
    if (!song || !link) {
      alert("Please fill at least song name and YouTube link.");
      return;
    }
    const artist = artistInput.value.trim() || "Unknown";

    addSong({ name: song, artist, link, addedBy: currentUser });

    // ✅ Give certificate only once per user
    giveCertificateIfFirstTime(currentUser);

    // Clear inputs
    songNameInput.value = "";
    artistInput.value = "";
    linkInput.value = "";
  });

  // ---------- Built‑in music player functions ----------
  function formatTime(seconds) {
    if (isNaN(seconds)) return "0:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
  }

  function loadTrack(index) {
    if (index >= 0 && index < trackList.length) {
      currentTrackIndex = index;
      holiPlayer.src = trackList[index].src;
      currentTrackName.textContent = `🎵 ${trackList[index].name}`;
      trackCount.textContent = `Track ${index+1} / ${trackList.length}`;
      seekSlider.value = 0;
      currentTimeSpan.textContent = "0:00";
      durationTimeSpan.textContent = "0:00";
    }
  }

  function playTrack() {
    holiPlayer.play().then(() => {
      isPlayerPlaying = true;
      playerPlayIcon.className = "fas fa-pause";
    }).catch(() => {});
  }

  function pauseTrack() {
    holiPlayer.pause();
    isPlayerPlaying = false;
    playerPlayIcon.className = "fas fa-play";
  }

  function nextTrack() {
    let newIndex = currentTrackIndex + 1;
    if (newIndex >= trackList.length) newIndex = 0;
    loadTrack(newIndex);
    playTrack();
  }

  function prevTrack() {
    let newIndex = currentTrackIndex - 1;
    if (newIndex < 0) newIndex = trackList.length - 1;
    loadTrack(newIndex);
    playTrack();
  }

  loadTrack(0);

  playPauseBtn.addEventListener("click", () => {
    if (isPlayerPlaying) {
      pauseTrack();
    } else {
      playTrack();
    }
  });

  nextTrackBtn.addEventListener("click", nextTrack);
  prevTrackBtn.addEventListener("click", prevTrack);
  holiPlayer.addEventListener("ended", nextTrack);

  holiPlayer.addEventListener("timeupdate", () => {
    if (!seeking && holiPlayer.duration) {
      const percent = (holiPlayer.currentTime / holiPlayer.duration) * 100;
      seekSlider.value = percent;
      currentTimeSpan.textContent = formatTime(holiPlayer.currentTime);
      durationTimeSpan.textContent = formatTime(holiPlayer.duration);
    }
  });

  holiPlayer.addEventListener("loadedmetadata", () => {
    durationTimeSpan.textContent = formatTime(holiPlayer.duration);
    seekSlider.max = 100;
  });

  seekSlider.addEventListener("input", (e) => {
    seeking = true;
    if (holiPlayer.duration) {
      const seekTime = (e.target.value / 100) * holiPlayer.duration;
      holiPlayer.currentTime = seekTime;
      currentTimeSpan.textContent = formatTime(seekTime);
    }
  });

  seekSlider.addEventListener("change", () => {
    seeking = false;
  });

  // ---------- Initial render ----------
  renderVisitorLog();
  renderPlaylist();
})();