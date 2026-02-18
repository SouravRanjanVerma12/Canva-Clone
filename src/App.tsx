import { useState, useMemo, useEffect, useRef } from 'react';
import './App.css'
import SplitPane from './components/SplitPane'
import VideoPane from './components/VideoPane'
import type { VideoPaneHandle } from './components/VideoPane'
import TextPane from './components/TextPane'
import type { TextPaneHandle } from './components/TextPane'
import { resolutions } from './constants/resolutions';

function App() {
  const [resolutionId, setResolutionId] = useState('16:9');
  const [zoom, setZoom] = useState(0.8);
  const [leftWidth, setLeftWidth] = useState(50);
  const [isRecording, setIsRecording] = useState(false);
  const [showTextPanel, setShowTextPanel] = useState(true);

  const videoPaneRef = useRef<VideoPaneHandle>(null);
  const textPaneRef = useRef<TextPaneHandle>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  const currentResolution = useMemo(() =>
    resolutions.find(r => r.id === resolutionId) || resolutions[0],
    [resolutionId]
  );

  useEffect(() => {
    const handleResize = () => {
      const padding = 120;
      const availableWidth = window.innerWidth - padding;
      const availableHeight = window.innerHeight - padding - 100;

      const scaleX = availableWidth / currentResolution.width;
      const scaleY = availableHeight / currentResolution.height;

      const newZoom = Math.min(scaleX, scaleY, 0.95);
      setZoom(newZoom);
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [currentResolution]);

  const recordingStateRef = useRef(false);

  const startExport = async () => {
    const videoEl = videoPaneRef.current?.getVideoElement();
    const textContent = textPaneRef.current?.getContent() || "";

    if (!videoEl || !videoEl.src) {
      alert("Please upload a video first!");
      return;
    }

    if (videoEl.readyState < 1) {
      await new Promise(resolve => {
        videoEl.onloadedmetadata = resolve;
      });
    }

    setIsRecording(true);
    recordingStateRef.current = true;

    const canvas = document.createElement('canvas');
    canvas.width = currentResolution.width;
    canvas.height = currentResolution.height;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    const stream = canvas.captureStream(30);
    const recorder = new MediaRecorder(stream, {
      mimeType: 'video/webm;codecs=vp9',
      videoBitsPerSecond: 5000000
    });

    const chunks: Blob[] = [];
    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunks.push(e.data);
    };

    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: 'video/webm' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `studio-export-${resolutionId}.webm`;
      a.click();
      URL.revokeObjectURL(url);
      setIsRecording(false);
      recordingStateRef.current = false;
    };

    recorder.start();
    recorderRef.current = recorder;

    const render = () => {
      if (!recordingStateRef.current) return;

      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const dividerX = showTextPanel ? (leftWidth / 100) * canvas.width : canvas.width;
      const vWidth = videoEl.videoWidth || 1920;
      const vHeight = videoEl.videoHeight || 1080;
      const targetAreaWidth = dividerX;
      const targetAreaHeight = canvas.height;

      const scale = Math.min(targetAreaWidth / vWidth, targetAreaHeight / vHeight);
      const drawW = vWidth * scale;
      const drawH = vHeight * scale;
      const drawX = (targetAreaWidth - drawW) / 2;
      const drawY = (targetAreaHeight - drawH) / 2;

      ctx.drawImage(videoEl, drawX, drawY, drawW, drawH);

      if (showTextPanel) {
        ctx.fillStyle = '#111827';
        ctx.fillRect(dividerX, 0, canvas.width - dividerX, canvas.height);

        ctx.fillStyle = 'white';
        ctx.font = `${canvas.height * 0.03}px monospace`;

        const lines = textContent.split('\n');
        const startX = dividerX + 40;
        let startY = 80;
        const lineHeight = canvas.height * 0.04;

        lines.forEach(line => {
          ctx.fillText(line, startX, startY);
          startY += lineHeight;
        });

        ctx.fillStyle = 'rgba(255,255,255,0.1)';
        ctx.fillRect(dividerX - 2, 0, 4, canvas.height);
      }

      animationFrameRef.current = requestAnimationFrame(render);
    };

    videoEl.currentTime = 0;
    videoEl.pause();

    try {
      await videoEl.play();
      render();

      videoEl.onended = () => {
        if (recorder.state === 'recording') {
          recorder.stop();
        }
        recordingStateRef.current = false;
        if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
      };
    } catch (err) {
      console.error("Playback failed:", err);
      setIsRecording(false);
      recordingStateRef.current = false;
    }
  };

  const stopExport = () => {
    if (recorderRef.current && recorderRef.current.state === 'recording') {
      recorderRef.current.stop();
    }
    if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    setIsRecording(false);
  };

  return (

    <div className="h-screen w-screen overflow-hidden bg-[#0a0f1e] flex flex-col items-center ">
      {/* Header Info */}
      <div className="w-full py-4 px-8 flex items-center justify-between border-b border-white/5 bg-[#0f172a]/80 backdrop-blur-md z-50">
        <div className="flex items-center space-x-4">
          <div className="w-8 h-8 rounded-lg bg-indigo-500 flex items-center justify-center font-bold text-white shadow-lg shadow-indigo-500/20">S</div>
          <div>
            <h1 className="text-sm font-bold text-slate-200">Sample Studio</h1>
            <p className="text-[10px] text-slate-500 font-medium tracking-wide">Dynamic Resolution Workspace</p>
          </div>
        </div>

        <div className="flex items-center space-x-6">
          {/* Panel Toggle Button */}
          <button
            onClick={() => setShowTextPanel(!showTextPanel)}
            className={`p-2 rounded-lg transition-colors border ${showTextPanel
              ? 'bg-indigo-500/10 border-indigo-500/50 text-indigo-400'
              : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
              }`}
            title={showTextPanel ? "Hide Editor Panel" : "Show Editor Panel"}
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7" />
            </svg>
          </button>

          <button
            onClick={isRecording ? stopExport : startExport}
            className={`px-6 py-2 rounded-full text-xs font-bold transition-all shadow-xl ${isRecording
              ? 'bg-red-500 hover:bg-red-600 text-white animate-pulse'
              : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-500/20'
              }`}
          >
            {isRecording ? 'Stop Encoding...' : 'Export Session (.webm)'}
          </button>

          <div className="flex flex-col items-end">
            <span className="text-[10px] uppercase tracking-tighter text-slate-600 font-black">Resolution</span>
            <span className="text-xs font-mono text-indigo-400">{currentResolution.width} x {currentResolution.height}</span>
          </div>
        </div>
      </div>

      {/* Main Workspace Area */}
      <div className="flex-1 w-full relative overflow-hidden items-center justify-center flex bg-dots">
        <div
          className="transition-all duration-500 ease-in-out origin-center relative"
          style={{
            width: `${currentResolution.width}px`,
            height: `${currentResolution.height}px`,
            transform: `scale(${zoom})`,
            boxShadow: '0 50px 100px -20px rgba(0, 0, 0, 0.7)',
          }}
        >
          <SplitPane
            leftWidth={leftWidth}
            onWidthChange={setLeftWidth}
            showRightPanel={showTextPanel}
            leftComponent={
              <VideoPane
                ref={videoPaneRef}
                resolutionId={resolutionId}
                onResolutionChange={setResolutionId}
              />
            }
            rightComponent={<TextPane ref={textPaneRef} />}
          />

          {isRecording && (
            <div className="absolute inset-0 bg-indigo-900/40 backdrop-blur-sm z-50 flex flex-col items-center justify-center border-4 border-indigo-500 rounded-lg">
              <div className="w-16 h-16 border-4 border-white/20 border-t-white rounded-full animate-spin mb-4"></div>
              <h3 className="text-2xl font-bold text-white mb-2 uppercase tracking-widest">Recording Canvas</h3>
              <p className="text-indigo-200 text-sm">Please do not resize or close the tab.</p>
            </div>
          )}
        </div>
      </div>

      <div className="w-full h-8 bg-[#0f172a] border-t border-white/5 px-4 flex items-center justify-between">
        <div className="text-[9px] text-slate-600 uppercase tracking-widest font-bold">Workspace Engine v1.0.6</div>
        <div className="flex space-x-4">
          <div className="flex items-center space-x-2">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
            <span className="text-[9px] text-slate-500 font-bold uppercase tracking-widest">Capture Module Ready</span>
          </div>
        </div>
      </div>

      <style>{`
        .bg-dots {
          background-image: radial-gradient(rgba(255, 255, 255, 0.05) 1px, transparent 1px);
          background-size: 30px 30px;
        }
      `}</style>
    </div>
  )
}

export default App
