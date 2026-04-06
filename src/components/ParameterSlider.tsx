import type { SimulationParameter } from '../types';

interface ParameterSliderProps {
  param: SimulationParameter;
  value: number;
  onChange: (value: number) => void;
}

export function ParameterSlider({ param, value, onChange }: ParameterSliderProps) {
  const percentage = ((value - param.min) / (param.max - param.min)) * 100;

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between">
        <label className="text-xs text-text-secondary">{param.nameDe}</label>
        <span className="text-xs font-mono text-nuc-blue-light">
          {value.toPrecision(4)} {param.unit}
        </span>
      </div>
      <div className="relative">
        <input
          type="range"
          min={param.min}
          max={param.max}
          step={param.step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="w-full h-1.5 rounded-full appearance-none cursor-pointer
            [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3.5 [&::-webkit-slider-thumb]:h-3.5
            [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-nuc-blue
            [&::-webkit-slider-thumb]:shadow-[0_0_6px_rgba(26,115,232,0.5)] [&::-webkit-slider-thumb]:cursor-pointer
            [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-nuc-blue-light"
          style={{
            background: `linear-gradient(to right, #1a73e8 0%, #1a73e8 ${percentage}%, #2d3548 ${percentage}%, #2d3548 100%)`,
          }}
        />
      </div>
      <div className="flex justify-between text-[10px] text-text-muted font-mono">
        <span>{param.min}</span>
        <span>{param.max}</span>
      </div>
    </div>
  );
}
