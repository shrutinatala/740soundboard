"use client";

import { useEffect, useState } from "react";
import SoundButton from "@/app/components/SoundButton";
import UploadDialog from "@/app/components/UploadDialog";
import { SoundMetadata } from "@/lib/storage";

export default function Home() {
  const [sounds, setSounds] = useState<SoundMetadata[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSounds = async () => {
    try {
      setIsLoading(true);
      const response = await fetch("/api/sounds");
      if (!response.ok) {
        throw new Error("Failed to fetch sounds");
      }
      const data = await response.json();
      setSounds(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load sounds");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSounds();
  }, []);

  const handleUploadComplete = () => {
    fetchSounds();
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-4xl font-bold tracking-tight mb-2">
              740 Soundboard
            </h1>
            <p className="text-muted-foreground">
              our fav sounds
            </p>
          </div>
          <UploadDialog onUploadComplete={handleUploadComplete} />
        </div>

        {error && (
          <div className="mb-6 p-4 bg-destructive/10 border border-destructive/20 rounded-lg text-destructive">
            {error}
          </div>
        )}

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <div className="text-muted-foreground">Loading sounds...</div>
          </div>
        ) : sounds.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <p className="text-lg text-muted-foreground mb-4">
              No sounds yet. Upload your first sound to get started!
            </p>
            <UploadDialog onUploadComplete={handleUploadComplete} />
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {sounds.map((sound) => (
              <SoundButton 
                key={sound.id} 
                sound={sound} 
                onDelete={fetchSounds}
              />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
