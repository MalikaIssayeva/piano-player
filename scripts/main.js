document.addEventListener("DOMContentLoaded", () => {
    const pianoKeys = document.querySelectorAll(".key");
    const recordControls = document.getElementById("recordControls");
    const startRecordButton = document.querySelector(".btn-startrecord");
    const stopRecordButton = document.querySelector(".btn-stoprecord");
    const downloadRecordButton = document.querySelector(".btn-downloadrecord");
    const preparedControls = document.getElementById("preparedControls");
    const playPreparedButton = document.querySelector(".btn-playprepared");
    const loadRecordingButton = document.querySelector(".btn-loadrecording");

    let isRecording = false;
    let startTime = null;
    let recordedNotes = [];
    let savedRecording = null;

    const interactiveModeButton = document.getElementById("interactiveMode");
    const preparedModeButton = document.getElementById("preparedMode");

    interactiveModeButton.addEventListener("click", () => {
        recordControls.style.display = "flex";
        preparedControls.style.display = "none";
    });

    preparedModeButton.addEventListener("click", () => {
        preparedControls.style.display = "flex";
        recordControls.style.display = "none";
    });

    const noteAudio = {};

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
    });

    document.addEventListener("keydown", (e) => {
        const keyElement = Array.from(pianoKeys).find(k => 
            k.dataset.key === e.key.toLowerCase()
        );
        
        if (keyElement) {
            playNote(keyElement.dataset.note, keyElement);
            keyElement.classList.add("active");
        }
    });

    document.addEventListener("keyup", (e) => {
        const keyElement = Array.from(pianoKeys).find(k => 
            k.dataset.key === e.key.toLowerCase()
        );
        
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
        } else {
            console.warn(`Sound for note ${note} not found`);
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
        
        savedRecording = song;

        const blob = new Blob([JSON.stringify(song, null, 2)], { 
            type: "application/json" 
        });
        
        const link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.download = "recording.json";
        link.click();
    });

    loadRecordingButton.addEventListener("click", () => {
        const input = document.createElement("input");
        input.type = "file";
        input.accept = ".json";
        input.addEventListener("change", (event) => {
            const file = event.target.files[0];
            const reader = new FileReader();
            reader.onload = () => {
                const data = JSON.parse(reader.result);
                savedRecording = data;
                alert("Recording loaded!");
            };
            reader.readAsText(file);
        });
        input.click();
    });

    playPreparedButton.addEventListener("click", () => {
        if (!savedRecording || savedRecording.notes.length === 0) {
            alert("Нет записи для воспроизведения.");
            return;
        }

        // Отключаем кнопку во время воспроизведения
        playPreparedButton.disabled = true;

        // Сортируем ноты по времени начала для надежности
        const sortedNotes = [...savedRecording.notes].sort((a, b) => a.startTime - b.startTime);
        
        // Запускаем воспроизведение каждой ноты с учетом ее startTime
        sortedNotes.forEach((note) => {
            setTimeout(() => {
                // Воспроизводим звук
                playNoteFromRecording(note.key);
                
                // Добавляем визуальный эффект нажатия клавиши
                const keyElement = Array.from(pianoKeys).find(k => k.dataset.note === note.key);
                if (keyElement) {
                    keyElement.classList.add("active");
                    setTimeout(() => {
                        keyElement.classList.remove("active");
                    }, 150); // Длительность подсветки клавиши
                }
            }, note.startTime);
        });

        // Включаем кнопку после окончания воспроизведения всех нот
        const lastNote = sortedNotes[sortedNotes.length - 1];
        setTimeout(() => {
            playPreparedButton.disabled = false;
        }, lastNote.startTime + 200); // Добавляем небольшой запас времени
    });

    function playNoteFromRecording(note) {
        const audio = noteAudio[note];
        if (audio) {
            // Создаем новый экземпляр аудио для каждого воспроизведения
            const newAudio = new Audio(audio.src);
            newAudio.play().catch(error => {
                console.error("Error playing sound:", error);
            });
        } else {
            console.warn(`Sound for note ${note} not found`);
        }
    }

    // Изменяем функцию записи, чтобы сохранять только необходимые данные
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

    // Изменяем функцию остановки записи, убираем лишние данные
    stopRecordButton.addEventListener("click", () => {
        isRecording = false;
        alert("Recording stopped");
    });

    // Изменяем формат сохраняемых данных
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
});