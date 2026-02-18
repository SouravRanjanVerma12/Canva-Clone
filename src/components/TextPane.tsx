import { useState, useImperativeHandle, forwardRef } from 'react';

export interface TextPaneHandle {
    getContent: () => string;
}

const TextPane = forwardRef<TextPaneHandle>((_, ref) => {
    const [content, setContent] = useState('');

    useImperativeHandle(ref, () => ({
        getContent: () => content
    }));

    return (
        <div className="flex flex-col h-full p-6 text-white overflow-hidden bg-slate-900/40">
            <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold bg-gradient-to-r from-emerald-400 to-cyan-500 bg-clip-text text-transparent">
                    Content Editor
                </h2>
                <div className="flex space-x-2">
                    <button
                        className="px-3 py-1.5 bg-emerald-600/20 hover:bg-emerald-600/40 text-emerald-400 text-[10px] font-bold rounded-lg border border-emerald-500/20 transition-all active:scale-95"
                    >
                        Save
                    </button>
                </div>
            </div>

            <div className="flex-1 rounded-xl bg-black/40 border border-white/5 overflow-hidden relative shadow-inner flex flex-col">
                <div className="bg-white/5 border-b border-white/5 px-4 py-2.5 flex space-x-3 items-center">
                    <div className="flex space-x-1.5">
                        {['B', 'I', 'U'].map(btn => (
                            <button key={btn} className="w-6 h-6 rounded bg-white/5 hover:bg-white/10 text-[9px] font-bold border border-white/5">{btn}</button>
                        ))}
                    </div>
                </div>

                <textarea
                    autoFocus
                    placeholder="Enter script or notes..."
                    className="flex-1 w-full bg-transparent border-none outline-none text-slate-300 p-6 leading-relaxed resize-none font-mono text-xs placeholder:text-slate-800"
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                />
            </div>

            <div className="mt-4 flex items-center justify-between text-[10px] text-slate-600 font-bold uppercase tracking-wider">
                <div className="flex items-center space-x-4">
                    <span>Words: {content.trim() === '' ? 0 : content.trim().split(/\s+/).length}</span>
                </div>
                <div className="flex items-center space-x-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-indigo-500"></div>
                    <span>Synced</span>
                </div>
            </div>
        </div>
    );
});

export default TextPane;
