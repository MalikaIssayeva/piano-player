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
    let activeNotes = new Map();

    interactiveModeButton.addEventListener("click", () => {
        if (recordControls.style.display === "flex") {
            recordControls.style.display = "none";
        } else {
            recordControls.style.display = "flex";
            preparedControls.style.display = "none";
        }
    });

    preparedModeButton.addEventListener("click", () => {
        if (preparedControls.style.display === "flex") {
            preparedControls.style.display = "none";
        } else {
            preparedControls.style.display = "flex";
            recordControls.style.display = "none";
        }
    });

    function getNormalizedNoteName(note) {
        return note.replace('#', 'sharp');
    }

    function displayError(message) {
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-message';
        errorDiv.textContent = message;
        document.body.appendChild(errorDiv);
        setTimeout(() => errorDiv.remove(), 3000);
    }

    pianoKeys.forEach(key => {
        const note = key.dataset.note;
        const normalizedNote = getNormalizedNoteName(note);
        const audio = new Audio(`sounds/${normalizedNote}.mp3`);

        audio.addEventListener('error', () => {
            displayError(`Error loading sound for ${normalizedNote}`);
        });

        audio.load();
        noteAudio[note] = audio;

        key.addEventListener("mousedown", () => {
            playNote(note, key);
            key.classList.add("active");
        });

        key.addEventListener("mouseup", () => {
            stopNote(note, key);
            key.classList.remove("active");
        });

        key.addEventListener("mouseleave", () => {
            if (key.classList.contains("active")) {
                stopNote(note, key);
                key.classList.remove("active");
            }
        });
    });

    document.addEventListener("keydown", (e) => {
        if (e.repeat) return;
        const key = e.key.toLowerCase();
        const noteElement = Array.from(pianoKeys).find(k => k.dataset.key === key);
        if (noteElement && !noteElement.classList.contains("active")) {
            playNote(noteElement.dataset.note);
            noteElement.classList.add("active");
        }
    });
    
    document.addEventListener("keyup", (e) => {
        const key = e.key.toLowerCase();
        const noteElement = Array.from(pianoKeys).find(k => k.dataset.key === key);
        if (noteElement) {
            stopNote(noteElement.dataset.note);
            noteElement.classList.remove("active");
        }
    });
    

    function playNote(note) {
        const audio = noteAudio[note];
        if (audio) {
            audio.currentTime = 0;
            audio.play().catch(() => {
                displayError("Error playing sound");
            });
        }
        if (isRecording) {
            const currentTime = Date.now();
            const start = startTime || currentTime;
            startTime = start;
            activeNotes.set(note, {
                key: note,
                startTime: currentTime - start
            });
        }
    }
    

    function stopNote(note) {
        if (isRecording && activeNotes.has(note)) {
            const noteData = activeNotes.get(note);
            const currentTime = Date.now();
            noteData.duration = currentTime - (startTime + noteData.startTime);
            recordedNotes.push(noteData);
            activeNotes.delete(note);
        }
    }

    function playNoteFromRecording(note, duration) {
        const audio = noteAudio[note];
        if (audio) {
            const newAudio = new Audio(audio.src);
            newAudio.play().catch(() => {
                displayError("Error playing sound");
            });
            const keyElement = Array.from(pianoKeys).find(k => k.dataset.note === note);
            if (keyElement) {
                keyElement.classList.add("active");
                setTimeout(() => {
                    keyElement.classList.remove("active");
                }, duration);
            }
        }
    }

    startRecordButton.addEventListener("click", () => {
        isRecording = true;
        startTime = null;
        recordedNotes = [];
        activeNotes.clear();
        displayError("Recording started");
    });

    stopRecordButton.addEventListener("click", () => {
        isRecording = false;
        activeNotes.clear();
        displayError("Recording stopped");
    });

    downloadRecordButton.addEventListener("click", () => {
        const lastNote = recordedNotes.reduce((latest, note) => {
            const noteEnd = note.startTime + (note.duration || 0);
            return noteEnd > latest ? noteEnd : latest;
        }, 0);

        const song = {
            name: "My Song",
            duration: lastNote,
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
                    displayError("Recording loaded successfully!");
                } catch {
                    displayError("Error loading file!");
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
            displayError("No recording loaded!");
            return;
        }
        if (!isPlaying) {
            isPlaying = true;
            playButton.disabled = true;
            const sortedNotes = [...savedRecording.notes].sort((a, b) => a.startTime - b.startTime);
            const totalDuration = savedRecording.duration || sortedNotes[sortedNotes.length - 1].startTime;
            let startPlayTime = Date.now();
            const updateProgress = () => {
                if (isPlaying) {
                    const elapsed = (Date.now() - startPlayTime) * playbackSpeed;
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
                        playNoteFromRecording(note.key, note.duration / playbackSpeed);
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
});
