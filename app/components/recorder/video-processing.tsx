"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { VideoProcessingOptions, VideoEffect } from "./types";
import {
  FastForward,
  Shuffle,
  Scissors,
  Wand2,
  Layers
} from "lucide-react";

interface VideoProcessingProps {
  onProcessingChange: (options: VideoProcessingOptions) => void;
}

export const VideoProcessing = ({ onProcessingChange }: VideoProcessingProps) => {
  const [options, setOptions] = useState<VideoProcessingOptions>({
    speed: 1,
    transition: { type: "fade", duration: 500 }
  });
  const [showEffectsPanel, setShowEffectsPanel] = useState(false);

  const handleSpeedChange = (value: number[]) => {
    const newOptions = { ...options, speed: value[0] };
    setOptions(newOptions);
    onProcessingChange(newOptions);
  };

  const handleShuffleChange = (type: "fade" | "slide" | "zoom") => {
    const newOptions = {
      ...options,
      transition: { type, duration: options.transition?.duration || 500 }
    };
    setOptions(newOptions);
    onProcessingChange(newOptions);
  };

  return (
    <Card className="p-6 space-y-6">
      <div className="space-y-4">
        <div className="space-y-2">
          <Label className="flex items-center gap-2">
            <FastForward className="w-4 h-4" />
            Playback Speed
          </Label>
          <Slider
            value={[options.speed || 1]}
            onValueChange={handleSpeedChange}
            min={0.25}
            max={2}
            step={0.25}
          />
          <div className="text-sm text-muted-foreground text-center">
            {options.speed || 1}x
          </div>
        </div>

        <div className="space-y-2">
          <Label className="flex items-center gap-2">
            <Shuffle className="w-4 h-4" />
            Shuffles
          </Label>
          <div className="grid grid-cols-3 gap-2">
            {["fade", "slide", "zoom"].map((type) => (
              <Button
                key={type}
                variant={
                  options.transition?.type === type ? "default" : "outline"
                }
                onClick={() => handleShuffleChange(type as any)}
                className="capitalize"
              >
                {type}
              </Button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label className="flex items-center gap-2">
              <Scissors className="w-4 h-4" />
              Auto Cut Silence
            </Label>
            <Switch
              checked={options.motionDetection}
              onCheckedChange={(checked) => {
                const newOptions = { ...options, motionDetection: checked };
                setOptions(newOptions);
                onProcessingChange(newOptions);
              }}
            />
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label className="flex items-center gap-2">
              <Wand2 className="w-4 h-4" />
              Apply Effects
            </Label>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowEffectsPanel(!showEffectsPanel)}
            >
              {showEffectsPanel ? "Hide Effects" : "Show Effects"}
            </Button>
          </div>

          {showEffectsPanel && (
            <div className="grid grid-cols-2 gap-2 mt-2">
              <Button
                variant="outline"
                onClick={() => {
                  const newOptions = {
                    ...options,
                    effects: [...(options.effects || []), "slowmo" as VideoEffect]
                  };
                  setOptions(newOptions);
                  onProcessingChange(newOptions);
                }}
              >
                Slow Motion
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  const newOptions = {
                    ...options,
                    effects: [...(options.effects || []), "timelapse" as VideoEffect]
                  };
                  setOptions(newOptions);
                  onProcessingChange(newOptions);
                }}
              >
                Timelapse
              </Button>
            </div>
          )}
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label className="flex items-center gap-2">
              <Layers className="w-4 h-4" />
              Region Selection
            </Label>
            <Switch
              checked={options.region?.enabled}
              onCheckedChange={(checked) => {
                const newOptions = {
                  ...options,
                  region: {
                    enabled: checked,
                    x: 0,
                    y: 0,
                    width: 100,
                    height: 100
                  }
                };
                setOptions(newOptions);
                onProcessingChange(newOptions);
              }}
            />
          </div>

          {options.region?.enabled && (
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Width (%)</Label>
                <Slider
                  value={[options.region.width]}
                  onValueChange={([width]) => {
                    const newOptions = {
                      ...options,
                      region: { ...options.region!, width }
                    };
                    setOptions(newOptions);
                    onProcessingChange(newOptions);
                  }}
                  min={10}
                  max={100}
                  step={1}
                />
              </div>
              <div className="space-y-2">
                <Label>Height (%)</Label>
                <Slider
                  value={[options.region.height]}
                  onValueChange={([height]) => {
                    const newOptions = {
                      ...options,
                      region: { ...options.region!, height }
                    };
                    setOptions(newOptions);
                    onProcessingChange(newOptions);
                  }}
                  min={10}
                  max={100}
                  step={1}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
};