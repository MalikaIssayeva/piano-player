document.addEventListener("DOMContentLoaded", () => {
    const pianoKeys = document.querySelectorAll(".key");
    const recordControls = document.getElementById("recordControls");
    const startRecordButton = document.querySelector(".btn-startrecord");
    const stopRecordButton = document.querySelector(".btn-stoprecord");
    const downloadRecordButton = document.querySelector(".btn-downloadrecord");
    const interactiveModeButton = document.getElementById("interactiveMode");
    let isRecording = false;
    let startTime = null;
    let recordedNotes = [];

    const keyToNoteMap = {
        "q": "C3", "2": "C#3", "w": "D3", "3": "D#3", "e": "E3",
        "r": "F3", "5": "F#3", "t": "G3", "6": "G#3", "y": "A3",
        "7": "A#3", "u": "B3", "i": "C4", "9": "C#4", "o": "D4",
        "0": "D#4", "p": "E4", "z": "F4", "s": "F#4", "x": "G4",
        "d": "G#4", "c": "A4", "f": "A#4", "v": "B4"
    };

    pianoKeys.forEach(key => {
        const note = key.dataset.note;
        key.addEventListener("mousedown", () => playNote(note, key));
    });

    document.addEventListener("keydown", (e) => {
        const note = keyToNoteMap[e.key.toLowerCase()];
        console.log("Key pressed:", e.key, "Mapped note:", note); 
        if (note) {
            const keyElement = Array.from(pianoKeys).find(k => k.dataset.note === note);
            if (keyElement) playNote(note, keyElement);
        }
    });

    function playNote(note, keyElement) {
        const audio = new Audio(`sounds/${note}.mp3`);
        audio.currentTime = 0;
        audio.play().catch(err => console.error(`Error playing ${note}:`, err));

        keyElement.classList.add("active");
        setTimeout(() => keyElement.classList.remove("active"), 150);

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

    interactiveModeButton.addEventListener("click", () => {
        if (recordControls.style.display === "flex") {
            recordControls.style.display = "none";
        } else {
            recordControls.style.display = "flex";
        }
    });
});
