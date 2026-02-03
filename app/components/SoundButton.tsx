"use client";

import { useState, useRef, useEffect } from "react";
import { SoundMetadata } from "@/lib/storage";
import { cn } from "@/lib/utils";
import { Trash2 } from "lucide-react";

interface SoundButtonProps {
  sound: SoundMetadata;
  onDelete?: () => void;
}

export default function SoundButton({ sound, onDelete }: SoundButtonProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    // Create audio element
    audioRef.current = new Audio(sound.url);
    
    // Handle play events
    audioRef.current.addEventListener("play", () => setIsPlaying(true));
    audioRef.current.addEventListener("ended", () => setIsPlaying(false));
    audioRef.current.addEventListener("pause", () => setIsPlaying(false));
    audioRef.current.addEventListener("error", () => setIsPlaying(false));

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, [sound.url]);

  const handleClick = (e: React.MouseEvent) => {
    // Don't play if clicking the delete button
    if ((e.target as HTMLElement).closest(".delete-button")) {
      return;
    }

    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      } else {
        audioRef.current.play().catch((error) => {
          console.error("Error playing sound:", error);
        });
      }
    }
  };

  const handleDelete = async (e: React.MouseEvent) => {
    e.stopPropagation();
    
    if (!confirm(`Are you sure you want to delete "${sound.name}"?`)) {
      return;
    }

    setIsDeleting(true);
    try {
      const response = await fetch(`/api/sounds?url=${encodeURIComponent(sound.url)}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Failed to delete sound");
      }

      if (onDelete) {
        onDelete();
      }
    } catch (error) {
      console.error("Error deleting sound:", error);
      alert("Failed to delete sound. Please try again.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="relative group">
      <button
        onClick={handleClick}
        className={cn(
          "aspect-square rounded-xl p-6 text-center transition-all duration-200 w-full",
          "bg-gradient-to-br from-primary/10 to-primary/5",
          "border-2 border-primary/20",
          "hover:border-primary/40 hover:shadow-lg hover:scale-105",
          "active:scale-95",
          "focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2",
          isPlaying && "border-primary/60 bg-primary/20 shadow-lg scale-105"
        )}
      >
        <div className="flex flex-col items-center justify-center h-full">
          <span className="text-lg font-semibold text-foreground break-words">
            {sound.name}
          </span>
          {isPlaying && (
            <span className="text-xs text-muted-foreground mt-2">Playing...</span>
          )}
        </div>
      </button>
      <button
        onClick={handleDelete}
        disabled={isDeleting}
        className={cn(
          "delete-button absolute top-2 right-2 p-1.5 rounded-md",
          "bg-destructive/10 text-destructive",
          "opacity-0 group-hover:opacity-100 transition-opacity",
          "hover:bg-destructive/20",
          "focus:outline-none focus:ring-2 focus:ring-destructive focus:ring-offset-2",
          isDeleting && "opacity-100 cursor-not-allowed"
        )}
        title="Delete sound"
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  );
}
