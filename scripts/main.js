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

    function getNormalizedNoteName(note) {
        return note.replace('#', 'sharp'); // Заменяем # на sharp для черных клавиш
    }

    // Инициализация звуков для каждой клавиши
    pianoKeys.forEach(key => {
        const note = key.dataset.note;
        const normalizedNote = getNormalizedNoteName(note);
        const audio = new Audio(`sounds/${normalizedNote}.mp3`);
        
        // Проверка на доступность аудиофайла
        audio.addEventListener('error', (e) => {
            console.error(`Ошибка загрузки звука для ${normalizedNote}:`, e);
        });

        audio.load(); // Загружаем аудио
        noteAudio[note] = audio;

        key.addEventListener("mousedown", () => {
            playNote(note, key);
            key.classList.add("active");
        });

        key.addEventListener("mouseup", () => {
            key.classList.remove("active");
        });
    });

    // Обработка нажатия клавиш на клавиатуре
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
            audio.currentTime = 0; // Сброс времени воспроизведения
            audio.play().catch(error => {
                console.error("Ошибка воспроизведения звука:", error);
            });
        } else {
            console.warn(`Звук для ноты ${note} не найден`);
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

    // Старт записи
    startRecordButton.addEventListener("click", () => {
        isRecording = true;
        startTime = null; // Сброс времени
        recordedNotes = [];
        alert("Recording started");
    });

    // Стоп записи
    stopRecordButton.addEventListener("click", () => {
        isRecording = false;
        const endTime = Date.now() - startTime;
        recordedNotes = recordedNotes.map(note => ({
            ...note,
            duration: endTime - note.startTime,
        }));
        alert("Recording stopped");
    });

    // Скачать запись
    downloadRecordButton.addEventListener("click", () => {
        const song = {
            name: "My Song",
            duration: recordedNotes[recordedNotes.length - 1]?.startTime || 0,
            notes: recordedNotes,
        };
        
        const blob = new Blob([JSON.stringify(song, null, 2)], { 
            type: "application/json" 
        });
        
        const link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.download = "recording.json";
        link.click();
    });

    // Переключение между режимами записи
    document.getElementById("interactiveMode").addEventListener("click", () => {
        recordControls.style.display = recordControls.style.display === "none" 
            ? "flex" 
            : "none";
    });
});
