"use client";

import { useEffect, useRef } from 'react';
import { Card } from "@/components/ui/card";

interface AudioVisualizationProps {
  stream: MediaStream;
  height?: number;
  waveColor?: string;
  backgroundColor?: string;
}

export const AudioVisualization = ({
  stream,
  height = 100,
  waveColor = '#4f46e5',
  backgroundColor = 'transparent'
}: AudioVisualizationProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const audioContext = new AudioContext();
    const source = audioContext.createMediaStreamSource(stream);
    const analyser = audioContext.createAnalyser();
    source.connect(analyser);
    analyser.fftSize = 2048;

    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const dpr = window.devicePixelRatio || 1;
    const canvasWidth = canvas.offsetWidth;

    const resizeCanvas = () => {
      if (!canvas) return;
      canvas.width = canvasWidth * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${canvasWidth}px`;
      canvas.style.height = `${height}px`;
      ctx.scale(dpr, dpr);
    };

    resizeCanvas();

    const draw = () => {
      if (!ctx || !canvas) return;

      analyser.getByteTimeDomainData(dataArray);

      ctx.fillStyle = backgroundColor;
      ctx.fillRect(0, 0, canvasWidth, height);

      ctx.lineWidth = 2;
      ctx.strokeStyle = waveColor;
      ctx.beginPath();

      const sliceWidth = canvasWidth / bufferLength;
      let x = 0;

      for (let i = 0; i < bufferLength; i++) {
        const v = dataArray[i] / 128.0;
        const y = (v * height) / 2;

        if (i === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }

        x += sliceWidth;
      }

      ctx.lineTo(canvasWidth, height / 2);
      ctx.stroke();

      animationRef.current = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      audioContext.close();
    };
  }, [stream, height, waveColor, backgroundColor]);

  return (
    <Card className="p-4">
      <canvas ref={canvasRef} style={{ display: 'block' }} />
    </Card>
  );
};
