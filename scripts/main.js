document.addEventListener("DOMContentLoaded", () => {
    const pianoKeys = document.querySelectorAll(".key");
    const recordControls = document.getElementById("recordControls");
    const startRecordButton = document.querySelector(".btn-startrecord");
    const stopRecordButton = document.querySelector(".btn-stoprecord");
    const downloadRecordButton = document.querySelector(".btn-downloadrecord");
    let isRecording = false;
    let startTime = null;
    let recordedNotes = [];

    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const noteAudio = {}; 

    pianoKeys.forEach(key => {
        const note = key.dataset.note;
        const audio = new Audio(`sounds/${note}.mp3`);
        audio.load(); 
        noteAudio[note] = audio;

        key.addEventListener("mousedown", () => {
            playNote(note, key);
            key.classList.add("active"); 
        });

        key.addEventListener("mouseup", () => {
            key.classList.remove("active");
        });
    });

    document.addEventListener("keydown", (e) => {
        const keyElement = Array.from(pianoKeys).find(k => k.dataset.key === e.key.toLowerCase());
        if (keyElement) {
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
            const source = audioContext.createBufferSource();
            const audioElement = new Audio(`sounds/${note}.mp3`);
            audioElement.play();
            source.connect(audioContext.destination);
            source.start(0);
        }

        if (isRecording) {
            const currentTime = Date.now();
            const start = startTime || currentTime;
            startTime = start;
            recordedNotes.push({
                key: note,
                startTime: currentTime - start,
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
        const endTime = Date.now() - startTime;
        recordedNotes = recordedNotes.map(note => ({
            ...note,
            duration: endTime - note.startTime,
        }));
        alert("Recording stopped");
    });

    downloadRecordButton.addEventListener("click", () => {
        const song = {
            name: "My Song",
            duration: recordedNotes[recordedNotes.length - 1]?.startTime || 0,
            notes: recordedNotes,
        };
        const blob = new Blob([JSON.stringify(song, null, 2)], { type: "application/json" });
        const link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.download = "recording.json";
        link.click();
    });

    document.getElementById("interactiveMode").addEventListener("click", () => {
        recordControls.style.display = recordControls.style.display === "none" ? "flex" : "none";
    });
});
