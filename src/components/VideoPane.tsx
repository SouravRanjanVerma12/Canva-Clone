import React, { useState, useRef, useImperativeHandle, forwardRef } from 'react';
import { resolutions } from '../constants/resolutions';

interface VideoPaneProps {
    resolutionId: string;
    onResolutionChange: (id: string) => void;
}

export interface VideoPaneHandle {
    getVideoElement: () => HTMLVideoElement | null;
}

const VideoPane = forwardRef<VideoPaneHandle, VideoPaneProps>(({ resolutionId, onResolutionChange }, ref) => {
    const [videoUrl, setVideoUrl] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const videoRef = useRef<HTMLVideoElement>(null);

    useImperativeHandle(ref, () => ({
        getVideoElement: () => videoRef.current
    }));

    const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const url = URL.createObjectURL(file);
            setVideoUrl(url);
        }
    };

    return (
        <div className="flex flex-col h-full p-6 text-white overflow-hidden bg-slate-900/50">
            <div className="flex flex-col space-y-4 mb-6">
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-bold bg-gradient-to-r from-blue-400 to-indigo-500 bg-clip-text text-transparent">
                        Video Workspace
                    </h2>
                    <button
                        onClick={() => fileInputRef.current?.click()}
                        className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-[10px] font-bold rounded-lg transition-all active:scale-95 shadow-lg shadow-indigo-500/10"
                    >
                        Upload
                    </button>
                </div>

                <div className="relative group">
                    <label className="text-[10px] uppercase tracking-widest text-slate-500 font-bold mb-1.5 block">Format / Resolution</label>
                    <select
                        value={resolutionId}
                        onChange={(e) => onResolutionChange(e.target.value)}
                        className="w-full appearance-none bg-white/5 border border-white/10 text-xs font-semibold px-4 py-2.5 rounded-lg outline-none cursor-pointer hover:bg-white/10 transition-colors"
                    >
                        {resolutions.map((res) => (
                            <option key={res.id} value={res.id} className="bg-slate-900 border-none">
                                {res.label} ({res.width}x{res.height})
                            </option>
                        ))}
                    </select>
                    <div className="absolute right-3 bottom-3 pointer-events-none text-slate-500 text-[10px]">▼</div>
                </div>

                <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileUpload}
                    className="hidden"
                    accept="video/*"
                />
            </div>

            <div className="relative flex-1 rounded-xl overflow-hidden bg-black/60 border border-white/5 shadow-2xl">
                {videoUrl ? (
                    <video
                        ref={videoRef}
                        src={videoUrl}
                        controls
                        crossOrigin="anonymous"
                        className="w-full h-full object-contain"
                    />
                ) : (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-600">
                        <svg className="w-10 h-10 mb-2 opacity-20" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                        </svg>
                        <p className="text-[10px] font-bold uppercase tracking-widest opacity-40">Ready for media</p>
                    </div>
                )}
            </div>
        </div>
    );
});

export default VideoPane;
