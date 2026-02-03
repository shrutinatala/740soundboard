import { put, list, del } from "@vercel/blob";

export interface SoundMetadata {
  id: string;
  name: string;
  url: string;
  uploadedAt: string;
}

const METADATA_BLOB_KEY = "sounds-metadata.json";

async function getMetadataBlob(): Promise<SoundMetadata[]> {
  try {
    const { blobs } = await list({
      prefix: METADATA_BLOB_KEY,
    });
    
    const metadataBlob = blobs.find((b) => b.pathname === METADATA_BLOB_KEY);
    if (metadataBlob) {
      const response = await fetch(metadataBlob.url);
      const data = await response.json();
      return Array.isArray(data) ? data : [];
    }
  } catch (error) {
    // Metadata file doesn't exist yet, return empty array
  }
  return [];
}

async function saveMetadataBlob(metadata: SoundMetadata[]): Promise<void> {
  const json = JSON.stringify(metadata, null, 2);
  const blob = new Blob([json], { type: "application/json" });
  await put(METADATA_BLOB_KEY, blob, {
    access: "public",
    addRandomSuffix: false,
  });
}

export async function uploadSound(
  file: File,
  name: string
): Promise<SoundMetadata> {
  const filename = `${Date.now()}-${file.name}`;
  const blob = await put(filename, file, {
    access: "public",
    addRandomSuffix: false,
  });

  const soundMetadata: SoundMetadata = {
    id: blob.url,
    name: name || file.name.replace(/\.[^/.]+$/, ""),
    url: blob.url,
    uploadedAt: new Date().toISOString(),
  };

  // Update metadata file
  const existingMetadata = await getMetadataBlob();
  const updatedMetadata = [...existingMetadata, soundMetadata];
  await saveMetadataBlob(updatedMetadata);

  return soundMetadata;
}

export async function listSounds(): Promise<SoundMetadata[]> {
  try {
    // Get metadata from the JSON blob file
    const metadata = await getMetadataBlob();
    
    // Verify that the blobs still exist
    const { blobs } = await list({
      prefix: "",
    });
    
    const blobUrls = new Set(blobs.map((b) => b.url));
    
    // Filter out metadata for blobs that no longer exist
    const validMetadata = metadata.filter((m) => blobUrls.has(m.url));
    
    // If metadata doesn't match blobs, update it
    if (validMetadata.length !== metadata.length) {
      await saveMetadataBlob(validMetadata);
    }
    
    return validMetadata;
  } catch (error) {
    console.error("Error listing sounds:", error);
    return [];
  }
}

export async function deleteSound(url: string): Promise<void> {
  try {
    await del(url);
    
    // Update metadata file
    const existingMetadata = await getMetadataBlob();
    const updatedMetadata = existingMetadata.filter((m) => m.url !== url);
    await saveMetadataBlob(updatedMetadata);
  } catch (error) {
    console.error("Error deleting sound:", error);
    throw error;
  }
}
