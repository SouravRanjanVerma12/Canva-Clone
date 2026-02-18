import { Stage, Layer, Rect, Text, Transformer } from "react-konva";
import { useRef, useState } from "react";
import Konva from "konva";

interface ShapeItem {
  id: string;
  type: "rect" | "text";
  x: number;
  y: number;
  text?: string;
}

const Canva = () => {
  const [shapes, setShapes] = useState<ShapeItem[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const transformerRef = useRef<Konva.Transformer>(null);

  const addRectangle = () => {
    setShapes((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        type: "rect",
        x: 100,
        y: 100,
      },
    ]);
  };

  const addText = () => {
    setShapes((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        type: "text",
        x: 150,
        y: 150,
        text: "Edit Me",
      },
    ]);
  };

  return (
    <div>
      <div style={{ marginBottom: 10 }}>
        <button onClick={addRectangle}>Add Rectangle</button>
        <button onClick={addText}>Add Text</button>
      </div>

      <Stage
        width={window.innerWidth}
        height={window.innerHeight - 60}
        onMouseDown={(e) => {
          if (e.target === e.target.getStage()) {
            setSelectedId(null);
          }
        }}
      >
        <Layer>
          {shapes.map((shape) => {
            if (shape.type === "rect") {
              return (
                <Rect
                  key={shape.id}
                  x={shape.x}
                  y={shape.y}
                  width={150}
                  height={100}
                  fill="blue"
                  draggable
                  onClick={() => setSelectedId(shape.id)}
                  onDragEnd={(e) => {
                    const newShapes = shapes.map((s) =>
                      s.id === shape.id
                        ? { ...s, x: e.target.x(), y: e.target.y() }
                        : s
                    );
                    setShapes(newShapes);
                  }}
                />
              );
            }

            return (
              <Text
                key={shape.id}
                x={shape.x}
                y={shape.y}
                text={shape.text}
                fontSize={24}
                fill="black"
                draggable
                onClick={() => setSelectedId(shape.id)}
                onDragEnd={(e) => {
                  const newShapes = shapes.map((s) =>
                    s.id === shape.id
                      ? { ...s, x: e.target.x(), y: e.target.y() }
                      : s
                  );
                  setShapes(newShapes);
                }}
              />
            );
          })}

          {selectedId && (
            <Transformer
              ref={transformerRef}
              nodes={[
                (document.querySelector(
                  `[data-id="${selectedId}"]`
                ) as unknown as Konva.Node),
              ]}
            />
          )}
        </Layer>
      </Stage>
    </div>
  );
};

export default Canva;
