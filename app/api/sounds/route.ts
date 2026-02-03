import { NextRequest, NextResponse } from "next/server";
import { uploadSound, listSounds, deleteSound } from "@/lib/storage";

export async function GET() {
  try {
    // Get sounds from blob storage
    const sounds = await listSounds();
    return NextResponse.json(sounds);
  } catch (error) {
    console.error("Error fetching sounds:", error);
    return NextResponse.json(
      { error: "Failed to fetch sounds" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File;
    const name = formData.get("name") as string;

    if (!file) {
      return NextResponse.json(
        { error: "No file provided" },
        { status: 400 }
      );
    }

    // Validate file type - check both MIME type and file extension
    const validTypes = [
      "audio/mpeg",
      "audio/wav",
      "audio/ogg",
      "audio/mp4",
      "audio/aac",
      "audio/webm",
      "video/mp4", // MP4 files can contain audio
    ];
    
    const validExtensions = [".mp3", ".wav", ".ogg", ".m4a", ".aac", ".webm", ".mp4"];
    const fileExtension = "." + file.name.split(".").pop()?.toLowerCase();
    
    const isValidType = validTypes.includes(file.type) || validExtensions.includes(fileExtension);
    
    if (!isValidType) {
      return NextResponse.json(
        { error: "Invalid file type. Please upload an audio file (MP3, WAV, OGG, M4A, AAC, WebM, MP4)." },
        { status: 400 }
      );
    }

    // Upload to blob storage
    const soundMetadata = await uploadSound(file, name || file.name);

    return NextResponse.json(soundMetadata, { status: 201 });
  } catch (error) {
    console.error("Error uploading sound:", error);
    return NextResponse.json(
      { error: "Failed to upload sound" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const url = searchParams.get("url");

    if (!url) {
      return NextResponse.json(
        { error: "No URL provided" },
        { status: 400 }
      );
    }

    await deleteSound(url);

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error("Error deleting sound:", error);
    return NextResponse.json(
      { error: "Failed to delete sound" },
      { status: 500 }
    );
  }
}
