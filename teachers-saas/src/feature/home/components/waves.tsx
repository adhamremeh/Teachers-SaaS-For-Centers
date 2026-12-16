
"use client";


interface WavesProps {
  className?: string;
  height?: string;
}

export default function Waves({
  className = "",
  height = "h-34",
}: WavesProps) {
  return (
    <div
      className={`w-screen absolute overflow select-none ${height} ${className}`}
    >
      <style>{`
        html, body {
          overflow-x: clip;
        }

        @keyframes waveFlowRight1 {
          0% {
            transform: translate3d(-50%, 0, 0);
          }
          100% {
            transform: translate3d(0%, 0, 0);
          }
        }

        @keyframes waveFlowRight2 {
          0% {
            transform: translate3d(-50%, 0, 0);
          }
          100% {
            transform: translate3d(0%, 0, 0);
          }
        }

        @keyframes waveFlowRight3 {
          0% {
            transform: translate3d(-50%, 0, 0);
          }
          100% {
            transform: translate3d(0%, 0, 0);
          }
        }

    
        .wave-move-1 {
          animation: waveFlowRight1 10s linear infinite;
          will-change: transform;
        }

        .wave-move-2 {
          animation: waveFlowRight2 28s linear infinite;
          will-change: transform;
        }

        .wave-move-3 {
          animation: waveFlowRight3 7s linear infinite;
          will-change: transform;
        }

        /* Adjust this translateY value to shift the new waves down. */
        .wave-layer-4,
        .wave-layer-5,
        .wave-layer-6 {
          transform: translateY(80px);
        }

        @media (min-width: 640px) {
          .wave-layer-4,
          .wave-layer-5,
          .wave-layer-6 {
            transform: translateY(136px);
          }
        }

  
      `}</style>

      {/* SVG linear gradient definitions for 3 shades of blue */}
      <svg className="absolute w-0 h-0" aria-hidden="true" focusable="false">
        <defs>
          {/* Wave 1: Soft Sky Blue */}
          <linearGradient id="wave-blue-1" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="var(--color-wave-100)" stopOpacity="0.45" />
            <stop offset="50%" stopColor="var(--color-wave-200)" stopOpacity="0.55" />
            <stop offset="100%" stopColor="var(--color-wave-300)" stopOpacity="0.45" />
          </linearGradient>

          {/* Wave 2: Medium Azure / Royal Blue */}
          <linearGradient id="wave-blue-2" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="var(--color-wave-300)" stopOpacity="0.65" />
            <stop offset="50%" stopColor="var(--color-wave-400)" stopOpacity="0.75" />
            <stop offset="100%" stopColor="var(--color-wave-500)" stopOpacity="0.65" />
          </linearGradient>

          {/* Wave 3: Deep Vibrant Blue into Dark Ocean Blue */}
          <linearGradient id="wave-blue-3" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="var(--color-wave-400)" stopOpacity="0.9" />
            <stop offset="40%" stopColor="var(--wave-core, var(--color-primary))" stopOpacity="0.95" />

            {/* 
            dark shade, doesn't look good 
            */}
            {/* <stop offset="100%" stopColor="var(--color-primary-darkest)" stopOpacity="0.98" /> */}
          </linearGradient>
        </defs>
      </svg>

      {/* WAVE 1 (Back Layer - Light Sky Blue) */}
      <div className="absolute inset-0 wave-layer-1 pointer-events-none">
        <svg
          viewBox="0 0 2880 160"
          preserveAspectRatio="none"
          className="absolute bottom-0 left-0 h-full w-[200%] wave-move-1"
        >
          <path
            d="M 0,65 C 240,20 480,110 720,65 C 960,20 1200,110 1440,65 C 1680,20 1920,110 2160,65 C 2400,20 2640,110 2880,65 L 2880,160 L 0,160 Z"
            fill="url(#wave-blue-1)"
          />
        </svg>
      </div>

      {/* WAVE 2 (Middle Layer - Medium Royal Blue) */}
      <div className="absolute inset-0 wave-layer-2 pointer-events-none">
        <svg
          viewBox="0 0 2880 160"
          preserveAspectRatio="none"
          className="absolute bottom-0 left-0 h-full w-[200%] wave-move-2"
        >
          <path
            d="M 0,80 C 120,40 120,120 240,80 C 360,40 360,120 480,80 C 600,40 600,120 720,80 C 840,40 840,120 960,80 C 1080,40 1080,120 1200,80 C 1320,40 1320,120 1440,80 C 1560,40 1560,120 1680,80 C 1800,40 1800,120 1920,80 C 2040,40 2040,120 2160,80 C 2280,40 2280,120 2400,80 C 2520,40 2520,120 2640,80 C 2760,40 2760,120 2880,80 L 2880,160 L 0,160 Z"
            fill="url(#wave-blue-2)"
          />
        </svg>
      </div>

      {/* WAVE 3 (Front Layer - Deep Vibrant Blue into Dark Ocean Blue) */}
      <div className="absolute inset-0 wave-layer-3 pointer-events-none">
        <svg
          viewBox="0 0 2880 160"
          preserveAspectRatio="none"
          className="absolute bottom-0 left-0 h-full w-[200%] wave-move-3"
        >
          <path
            d="M 0,95 C 360,130 360,60 720,95 C 1080,130 1080,60 1440,95 C 1800,130 1800,60 2160,95 C 2520,130 2520,60 2880,95 L 2880,160 L 0,160 Z"
            fill="url(#wave-blue-3)"
          />
        </svg>
      </div>

      {/* Additional mirrored waves */}
      <div className="absolute inset-0 wave-layer-4 pointer-events-none">
        <svg viewBox="0 0 2880 160" preserveAspectRatio="none" className="absolute bottom-0 left-0 h-full w-[200%] wave-move-1 -scale-y-100">
          <path d="M 0,65 C 240,20 480,110 720,65 C 960,20 1200,110 1440,65 C 1680,20 1920,110 2160,65 C 2400,20 2640,110 2880,65 L 2880,160 L 0,160 Z" fill="url(#wave-blue-1)" />
        </svg>
      </div>
      <div className="absolute inset-0 wave-layer-5 pointer-events-none">
        <svg viewBox="0 0 2880 160" preserveAspectRatio="none" className="absolute bottom-0 left-0 h-full w-[200%] wave-move-2 -scale-y-100">
          <path d="M 0,80 C 120,40 120,120 240,80 C 360,40 360,120 480,80 C 600,40 600,120 720,80 C 840,40 840,120 960,80 C 1080,40 1080,120 1200,80 C 1320,40 1320,120 1440,80 C 1560,40 1560,120 1680,80 C 1800,40 1800,120 1920,80 C 2040,40 2040,120 2160,80 C 2280,40 2280,120 2400,80 C 2520,40 2520,120 2640,80 C 2760,40 2760,120 2880,80 L 2880,160 L 0,160 Z" fill="url(#wave-blue-2)" />
        </svg>
      </div>
      <div className="absolute inset-0 wave-layer-6 pointer-events-none">
        <svg viewBox="0 0 2880 160" preserveAspectRatio="none" className="absolute bottom-0 left-0 h-full w-[200%] wave-move-3 -scale-y-100">
          <path d="M 0,95 C 360,130 360,60 720,95 C 1080,130 1080,60 1440,95 C 1800,130 1800,60 2160,95 C 2520,130 2520,60 2880,95 L 2880,160 L 0,160 Z" fill="url(#wave-blue-3)" />
        </svg>
      </div>
    </div>
  );
}
