"use client";

import { useState, useEffect, useRef } from "react";

interface Segment {
    id: number;
    start_ms: number;
    end_ms: number;
    text_en: string;
    text_zh?: string;
}

interface AudioPlayerProps {
    lesson: {
        id: number;
        name: string;
        audio_path: string;
    };
    onNext: () => void;
}

type PlayMode = 'sequence' | 'loop';

export default function AudioPlayer({ lesson, onNext }: AudioPlayerProps) {
    const [segments, setSegments] = useState<Segment[]>([]);
    const [currentTimeMs, setCurrentTimeMs] = useState(0);
    const [playMode, setPlayMode] = useState<PlayMode>('sequence');
    const audioRef = useRef<HTMLAudioElement>(null);

    useEffect(() => {
        fetch(`/api/segments?lessonId=${lesson.id}`)
            .then((res) => res.json())
            .then((data) => {
                setSegments(data);
                if (audioRef.current) {
                    audioRef.current.play().catch(e => console.log("Auto-play prevented:", e));
                }
            });
    }, [lesson.id]);

    const onTimeUpdate = () => {
        if (audioRef.current) {
            setCurrentTimeMs(audioRef.current.currentTime * 1000);
        }
    };

    const handleEnded = () => {
        if (playMode === 'loop') {
            if (audioRef.current) {
                audioRef.current.currentTime = 0;
                audioRef.current.play();
            }
        } else {
            onNext();
        }
    };

    const seekTo = (ms: number) => {
        if (audioRef.current) {
            audioRef.current.currentTime = ms / 1000;
            audioRef.current.play();
        }
    };

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="glass p-6 rounded-3xl space-y-4">
                <div className="flex justify-between items-center">
                    <h3 className="text-lg font-semibold">{lesson.name}</h3>
                    <button
                        onClick={() => setPlayMode(m => m === 'sequence' ? 'loop' : 'sequence')}
                        className={`px-3 py-1 rounded-md text-xs font-medium border transition-colors flex items-center gap-1 ${playMode === 'loop'
                            ? "bg-indigo-500 text-white border-indigo-500"
                            : "text-gray-400 border-gray-600 hover:text-white"
                            }`}
                        title={playMode === 'loop' ? "当前：单曲循环" : "当前：顺序播放"}
                    >
                        {playMode === 'loop' ? '🔂 单曲循环' : '🔁 顺序播放'}
                    </button>
                </div>
                <audio
                    ref={audioRef}
                    src={`/api/audio?path=${encodeURIComponent(lesson.audio_path)}`}
                    controls
                    className="w-full"
                    onTimeUpdate={onTimeUpdate}
                    onEnded={handleEnded}
                />
            </div>

            {/* Transcript removed as per user request */}

        </div>
    );
}
