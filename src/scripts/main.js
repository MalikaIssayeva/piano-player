document.addEventListener("DOMContentLoaded", () => {
    const pianoKeys = document.querySelectorAll(".key");
    const recordControls = document.getElementById("recordControls");
    const preparedControls = document.getElementById("preparedControls");
    const interactiveModeButton = document.getElementById("interactiveMode");
    const preparedModeButton = document.getElementById("preparedMode");
    const startRecordButton = document.querySelector(".btn-startrecord");
    const stopRecordButton = document.querySelector(".btn-stoprecord");
    const downloadRecordButton = document.querySelector(".btn-downloadrecord");
    const playButton = document.querySelector(".btn-play");
    const pauseButton = document.querySelector(".btn-pause");
    const stopButton = document.querySelector(".btn-stop");
    const loadButton = document.getElementById("loadSong");
    const speedControl = document.getElementById("speedControl");
    const speedValue = document.getElementById("speedValue");
    const progressBar = document.getElementById("progressBar");

    let isRecording = false;
    let isPlaying = false;
    let startTime = null;
    let recordedNotes = [];
    let savedRecording = null;
    let playbackSpeed = 1;
    let currentPlayback = null;
    const noteAudio = {};

    interactiveModeButton.addEventListener("click", () => {
        recordControls.style.display = "flex";
        preparedControls.style.display = "none";
    });

    preparedModeButton.addEventListener("click", () => {
        preparedControls.style.display = "flex";
        recordControls.style.display = "none";
    });

    function getNormalizedNoteName(note) {
        return note.replace('#', 'sharp');
    }

    pianoKeys.forEach(key => {
        const note = key.dataset.note;
        const normalizedNote = getNormalizedNoteName(note);
        const audio = new Audio(`sounds/${normalizedNote}.mp3`);
        
        audio.addEventListener('error', (e) => {
            console.error(`Error loading sound for ${normalizedNote}:`, e);
        });

        audio.load();
        noteAudio[note] = audio;

        key.addEventListener("mousedown", () => {
            playNote(note, key);
            key.classList.add("active");
        });

        key.addEventListener("mouseup", () => {
            key.classList.remove("active");
        });

        key.addEventListener("mouseleave", () => {
            key.classList.remove("active");
        });
    });

    document.addEventListener("keydown", (e) => {
        if (e.repeat) return;

        const keyElement = Array.from(pianoKeys).find(k => k.dataset.key === e.key.toLowerCase());
        if (keyElement && !keyElement.classList.contains("active")) {
            playNote(keyElement.dataset.note, keyElement);
            keyElement.classList.add("active");
        }
    });

    document.addEventListener("keyup", (e) => {
        const keyElement = Array.from(pianoKeys).find(k => k.dataset.key === e.key.toLowerCase());
        if (keyElement) {
            keyElement.classList.remove("active");
        }
    });

    function playNote(note, keyElement) {
        const audio = noteAudio[note];
        
        if (audio) {
            audio.currentTime = 0;
            audio.play().catch(error => {
                console.error("Error playing sound:", error);
            });
        }

        if (isRecording) {
            const currentTime = Date.now();
            const start = startTime || currentTime;
            startTime = start;
            
            recordedNotes.push({
                key: note,
                startTime: currentTime - start
            });
        }
    }

    function playNoteFromRecording(note) {
        const audio = noteAudio[note];
        if (audio) {
            const newAudio = new Audio(audio.src);
            newAudio.play().catch(error => {
                console.error("Error playing sound:", error);
            });
        }
    }

    startRecordButton.addEventListener("click", () => {
        isRecording = true;
        startTime = null;
        recordedNotes = [];
        alert("Recording started");
    });

    stopRecordButton.addEventListener("click", () => {
        isRecording = false;
        alert("Recording stopped");
    });

    downloadRecordButton.addEventListener("click", () => {
        const song = {
            name: "My Song",
            notes: recordedNotes
        };
        
        savedRecording = song;

        const blob = new Blob([JSON.stringify(song, null, 2)], { 
            type: "application/json" 
        });
        
        const link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.download = "recording.json";
        link.click();
    });

    loadButton.addEventListener("change", (event) => {
        const file = event.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    savedRecording = JSON.parse(e.target.result);
                    alert("Recording loaded successfully!");
                } catch (error) {
                    console.error("Error parsing file:", error);
                    alert("Error loading file!");
                }
            };
            reader.readAsText(file);
        }
    });

    speedControl.addEventListener("input", (e) => {
        playbackSpeed = parseFloat(e.target.value);
        speedValue.textContent = `${playbackSpeed}x`;
    });

    playButton.addEventListener("click", () => {
        if (!savedRecording || !savedRecording.notes || savedRecording.notes.length === 0) {
            alert("No recording loaded!");
            return;
        }

        if (!isPlaying) {
            isPlaying = true;
            playButton.disabled = true;
            
            const sortedNotes = [...savedRecording.notes].sort((a, b) => a.startTime - b.startTime);
            const totalDuration = sortedNotes[sortedNotes.length - 1].startTime;
            
            let startTime = Date.now();
            const updateProgress = () => {
                if (isPlaying) {
                    const elapsed = (Date.now() - startTime) * playbackSpeed;
                    const progress = (elapsed / totalDuration) * 100;
                    progressBar.value = Math.min(progress, 100);
                    
                    if (progress < 100) {
                        requestAnimationFrame(updateProgress);
                    }
                }
            };
            updateProgress();

            sortedNotes.forEach((note) => {
                currentPlayback = setTimeout(() => {
                    if (isPlaying) {
                        playNoteFromRecording(note.key);
                        const keyElement = Array.from(pianoKeys).find(k => k.dataset.note === note.key);
                        if (keyElement) {
                            keyElement.classList.add("active");
                            setTimeout(() => {
                                keyElement.classList.remove("active");
                            }, 150);
                        }
                    }
                }, note.startTime / playbackSpeed);
            });

            setTimeout(() => {
                isPlaying = false;
                playButton.disabled = false;
                progressBar.value = 100;
            }, totalDuration / playbackSpeed);
        }
    });

    pauseButton.addEventListener("click", () => {
        isPlaying = false;
        if (currentPlayback) {
            clearTimeout(currentPlayback);
        }
        playButton.disabled = false;
    });

    stopButton.addEventListener("click", () => {
        isPlaying = false;
        if (currentPlayback) {
            clearTimeout(currentPlayback);
        }
        playButton.disabled = false;
        progressBar.value = 0;
    });

    function displayError(message) {
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-message';
        errorDiv.textContent = message;
        document.body.appendChild(errorDiv);
        setTimeout(() => errorDiv.remove(), 3000);
    }
});
