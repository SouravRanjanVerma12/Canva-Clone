import { useCallback, useEffect, useRef } from 'react';
import './SplitPane.css';

interface SplitPaneProps {
    leftComponent: React.ReactNode;
    rightComponent: React.ReactNode;
    leftWidth: number;
    onWidthChange: (width: number) => void;
    showRightPanel: boolean;
}

const SplitPane: React.FC<SplitPaneProps> = ({
    leftComponent,
    rightComponent,
    leftWidth,
    onWidthChange,
    showRightPanel
}) => {
    const isResizing = useRef(false);
    const containerRef = useRef<HTMLDivElement>(null);

    const startResizing = useCallback(() => {
        if (!showRightPanel) return;
        isResizing.current = true;
        document.body.style.cursor = 'col-resize';
    }, [showRightPanel]);

    const stopResizing = useCallback(() => {
        isResizing.current = false;
        document.body.style.cursor = 'default';
    }, []);

    const resize = useCallback(
        (mouseMoveEvent: MouseEvent) => {
            if (isResizing.current && containerRef.current) {
                const containerRect = containerRef.current.getBoundingClientRect();
                const newLeftWidth = ((mouseMoveEvent.clientX - containerRect.left) / containerRect.width) * 100;

                if (newLeftWidth > 5 && newLeftWidth < 95) {
                    onWidthChange(newLeftWidth);
                }
            }
        },
        [onWidthChange]
    );

    useEffect(() => {
        window.addEventListener('mousemove', resize);
        window.addEventListener('mouseup', stopResizing);
        return () => {
            window.removeEventListener('mousemove', resize);
            window.removeEventListener('mouseup', stopResizing);
        };
    }, [resize, stopResizing]);

    return (
        <div ref={containerRef} className="split-pane-container flex w-full h-full overflow-hidden relative">
            <div
                className="pane left-pane h-full overflow-hidden transition-[width] duration-300 ease-in-out"
                style={{ width: showRightPanel ? `${leftWidth}%` : '100%' }}
            >
                {leftComponent}
            </div>

            {showRightPanel && (
                <>
                    <div
                        className="resizer w-2 cursor-col-resize z-10 flex items-center justify-center bg-white/5 hover:bg-indigo-500/50 transition-colors"
                        onMouseDown={startResizing}
                    >
                        <div className="resizer-handle w-1 h-12 bg-white/20 rounded-full"></div>
                    </div>

                    <div
                        className="pane right-pane h-full overflow-hidden transition-[width] duration-300 ease-in-out"
                        style={{ width: `${100 - leftWidth}%` }}
                    >
                        {rightComponent}
                    </div>
                </>
            )}
        </div>
    );
};

export default SplitPane;
