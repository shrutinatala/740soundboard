# Soundboard

A modern web application for managing and playing your favorite sounds. Built with Next.js, React, Tailwind CSS, and shadcn/ui.

## Features

- 🎵 Upload audio files (MP3, WAV, OGG, M4A, AAC, WebM)
- 🔊 Click to play sounds with visual feedback
- 📱 Responsive design that works on all devices
- 🎨 Beautiful, modern UI with rounded-edge buttons
- 💾 Local file storage (files saved in `public/sounds/`)

## Getting Started

### Prerequisites

- Node.js 18+ and npm

### Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd 740soundboard
```

2. Install dependencies:
```bash
npm install
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Storage

Sounds are stored locally:
- **Audio files**: Saved in `public/sounds/` directory
- **Metadata**: Stored in `data/sounds-metadata.json`

These directories are created automatically when you upload your first sound.

## Deployment

### Deploy to Vercel

1. Push your code to GitHub
2. Import your repository in [Vercel](https://vercel.com)
3. Deploy!

**Note**: For production deployments, you may want to switch to cloud storage (like Vercel Blob) as Vercel's filesystem is read-only except for `/tmp`. The current setup works great for local development!

## Usage

1. Click "Upload Sound" to add a new audio file
2. Enter a name for your sound (optional)
3. Select an audio file and upload
4. Click on any sound button to play it
5. Click again while playing to stop

## Tech Stack

- **Next.js 14** - React framework with App Router
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **shadcn/ui** - UI components
- **Local File System** - File storage (for development)

## License

MIT
