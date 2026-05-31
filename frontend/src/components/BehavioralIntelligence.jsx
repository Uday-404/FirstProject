import { Activity } from 'lucide-react';
import { useEffect, useState, useRef } from 'react';

const BehavioralIntelligence = ({ metrics }) => {
  const [data, setData] = useState([]);
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!metrics) return;

    const newPoint = {
      time: new Date().toLocaleTimeString(),
      baseline: metrics.baseline_traffic,
      current: metrics.current_traffic,
    };

    setData(prev => [...prev.slice(-20), newPoint]);
  }, [metrics]);

  useEffect(() => {
    if (!canvasRef.current || data.length < 2) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;

    ctx.clearRect(0, 0, width, height);

    const maxValue = Math.max(...data.flatMap(d => [d.baseline, d.current]));
    const padding = 40;
    const graphWidth = width - padding * 2;
    const graphHeight = height - padding * 2;

    // Draw grid
    ctx.strokeStyle = '#1A1A1A';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 5; i++) {
      const y = padding + (graphHeight / 5) * i;
      ctx.beginPath();
      ctx.moveTo(padding, y);
      ctx.lineTo(width - padding, y);
      ctx.stroke();
    }

    // Draw lines
    const drawLine = (dataKey, color) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      
      data.forEach((point, i) => {
        const x = padding + (graphWidth / (data.length - 1)) * i;
        const y = padding + graphHeight - (point[dataKey] / maxValue) * graphHeight;
        
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      
      ctx.stroke();
    };

    drawLine('baseline', '#10B981');
    drawLine('current', '#00E5FF');

  }, [data]);

  return (
    <div className="bg-[#0A0A0A] border border-[#1A1A1A] rounded-sm" data-testid="behavioral-intelligence">
      <div className="h-12 border-b border-[#1A1A1A] px-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-cyber-cyan" />
          <span className="text-xs uppercase tracking-[0.2em] text-zinc-500 font-mono">BEHAVIORAL ANALYSIS</span>
        </div>
      </div>
      
      <div className="p-4">
        <canvas 
          ref={canvasRef} 
          width={800} 
          height={200}
          className="w-full h-[200px]"
          style={{ imageRendering: 'crisp-edges' }}
        />
        
        <div className="mt-4 flex items-center gap-6 text-xs font-mono">
          <div className="flex items-center gap-2">
            <div className="w-3 h-0.5 bg-emerald" />
            <span className="text-zinc-400">Baseline: {metrics?.baseline_traffic || 0}</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-0.5 bg-cyber-cyan" />
            <span className="text-zinc-400">Current: {metrics?.current_traffic || 0}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BehavioralIntelligence;
