# Piano Player

A simple web-based piano player with interactive and prepared modes. Users can play piano using a virtual keyboard, record their performance, and play back pre-recorded piano sequences.

## Features

### Interactive Mode
- **Virtual piano keyboard** with at least 2 octaves (24 keys).
- **Keyboard and mouse input** support.
- **Real-time sound generation** using the Web Audio API.
- **Recording functionality**:
  - Captures key presses and releases with precise timing.
  - Allows downloading recordings as JSON files.
- **Visual feedback** for key presses during recording.

### Prepared Mode
- **Playback pre-recorded sequences** stored in JSON format.
- **Playback controls**:
  - Play, pause, stop, and speed adjustment.
  - Visual indication of upcoming key presses.
- **Switch between different songs**.

## Audio and Visual Features
- **Generate piano sounds** for each key.
- **Simultaneous key press support**.
- **Clear distinction** between black and white keys.
- **Responsive design** optimized for different screen sizes.

## Setup

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd piano-player
   ```

2. Install dependencies (if needed):
   ```bash
   npm install
   ```

3. Run the project:
   Open `index.html` in your browser to start using the Piano Player.

## Development

### Running the Linter
To ensure code quality, run the following command to check for linting errors:
```bash
npm run lint
```

### Key Mappings
| Key    | Note  |
|--------|-------|
| `q`    | C3    |
| `2`    | C#3   |
| `w`    | D3    |
| `3`    | D#3   |
| `e`    | E3    |
| `r`    | F3    |
| `5`    | F#3   |
| `t`    | G3    |
| `6`    | G#3   |
| `y`    | A3    |
| `7`    | A#3   |
| `u`    | B3    |
| `i`    | C4    |
| `9`    | C#4   |
| `o`    | D4    |
| `0`    | D#4   |
| `p`    | E4    |
| `z`    | F4    |
| `s`    | F#4   |
| `x`    | G4    |
| `d`    | G#4   |
| `c`    | A4    |
| `f`    | A#4   |
| `v`    | B4    |
| `b`    | C5    |
| `n`    | C#5   |
| `m`    | D5    |
| `j`    | D#5   |
| `h`    | E5    |

---
