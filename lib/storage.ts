import { promises as fs } from "fs";
import path from "path";

export interface SoundMetadata {
  id: string;
  name: string;
  url: string;
  uploadedAt: string;
}

const SOUNDS_DIR = path.join(process.cwd(), "public", "sounds");
const METADATA_FILE = path.join(process.cwd(), "data", "sounds-metadata.json");

// Ensure directories exist
async function ensureDirectories() {
  await fs.mkdir(SOUNDS_DIR, { recursive: true });
  await fs.mkdir(path.dirname(METADATA_FILE), { recursive: true });
}

async function getMetadata(): Promise<SoundMetadata[]> {
  try {
    await ensureDirectories();
    const data = await fs.readFile(METADATA_FILE, "utf-8");
    return JSON.parse(data);
  } catch (error) {
    // File doesn't exist yet, return empty array
    return [];
  }
}

async function saveMetadata(metadata: SoundMetadata[]): Promise<void> {
  await ensureDirectories();
  await fs.writeFile(METADATA_FILE, JSON.stringify(metadata, null, 2), "utf-8");
}

export async function uploadSound(
  file: File,
  name: string
): Promise<SoundMetadata> {
  await ensureDirectories();

  // Generate unique filename
  const timestamp = Date.now();
  const extension = path.extname(file.name);
  const filename = `${timestamp}-${file.name}`;
  const filepath = path.join(SOUNDS_DIR, filename);

  // Convert File to Buffer and save
  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);
  await fs.writeFile(filepath, buffer);

  const soundMetadata: SoundMetadata = {
    id: filename,
    name: name || file.name.replace(/\.[^/.]+$/, ""),
    url: `/sounds/${filename}`,
    uploadedAt: new Date().toISOString(),
  };

  // Update metadata file
  const existingMetadata = await getMetadata();
  const updatedMetadata = [...existingMetadata, soundMetadata];
  await saveMetadata(updatedMetadata);

  return soundMetadata;
}

export async function listSounds(): Promise<SoundMetadata[]> {
  try {
    await ensureDirectories();
    
    // Get metadata from JSON file
    const metadata = await getMetadata();
    
    // Verify files still exist
    const existingFiles = await fs.readdir(SOUNDS_DIR);
    const fileSet = new Set(existingFiles);
    
    // Filter out metadata for files that no longer exist
    const validMetadata = metadata.filter((m) => {
      const filename = path.basename(m.url);
      return fileSet.has(filename);
    });
    
    // If metadata doesn't match files, update it
    if (validMetadata.length !== metadata.length) {
      await saveMetadata(validMetadata);
    }
    
    return validMetadata;
  } catch (error) {
    console.error("Error listing sounds:", error);
    return [];
  }
}

export async function deleteSound(url: string): Promise<void> {
  try {
    await ensureDirectories();
    
    // Extract filename from URL
    const filename = path.basename(url);
    const filepath = path.join(SOUNDS_DIR, filename);
    
    // Delete the file
    await fs.unlink(filepath);
    
    // Update metadata
    const existingMetadata = await getMetadata();
    const updatedMetadata = existingMetadata.filter((m) => m.url !== url);
    await saveMetadata(updatedMetadata);
  } catch (error) {
    console.error("Error deleting sound:", error);
    throw error;
  }
}
