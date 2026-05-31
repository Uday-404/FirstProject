import { useEffect, useState, useRef } from 'react';
import { Globe, AlertTriangle, MapPin, Radar } from 'lucide-react';

const ThreatHeatmap = ({ simulationActive }) => {
  const canvasRef = useRef(null);
  const [attacks, setAttacks] = useState([]);
  const [activeRegions, setActiveRegions] = useState([]);
  const animationRef = useRef(null);

  const attackOrigins = [
    { name: 'Beijing', x: 0.74, y: 0.36, country: 'CN' },
    { name: 'Moscow', x: 0.59, y: 0.26, country: 'RU' },
    { name: 'London', x: 0.48, y: 0.30, country: 'UK' },
    { name: 'New York', x: 0.24, y: 0.36, country: 'US' },
    { name: 'São Paulo', x: 0.30, y: 0.68, country: 'BR' },
    { name: 'Mumbai', x: 0.66, y: 0.50, country: 'IN' },
    { name: 'Tokyo', x: 0.83, y: 0.38, country: 'JP' },
    { name: 'Sydney', x: 0.87, y: 0.74, country: 'AU' },
    { name: 'Lagos', x: 0.51, y: 0.58, country: 'NG' },
    { name: 'Dubai', x: 0.62, y: 0.46, country: 'AE' },
    { name: 'Seoul', x: 0.80, y: 0.36, country: 'KR' },
    { name: 'Berlin', x: 0.53, y: 0.28, country: 'DE' },
  ];

  const target = { x: 0.5, y: 0.5 };

  useEffect(() => {
    const interval = setInterval(() => {
      const origin = attackOrigins[Math.floor(Math.random() * attackOrigins.length)];
      const isThreat = simulationActive ? Math.random() > 0.2 : Math.random() > 0.75;
      
      if (isThreat) {
        const newAttack = {
          id: Date.now() + Math.random(),
          origin,
          progress: 0,
          isCritical: simulationActive && Math.random() > 0.4,
        };
        
        setAttacks(prev => [...prev, newAttack].slice(-20));
        
        setActiveRegions(prev => {
          const filtered = prev.filter(r => r.name !== origin.name);
          return [...filtered, { ...origin, timestamp: Date.now(), isCritical: newAttack.isCritical }];
        });
      }
    }, simulationActive ? 250 : 1200);

    return () => clearInterval(interval);
  }, [simulationActive]);

  useEffect(() => {
    const cleanupInterval = setInterval(() => {
      setAttacks(prev => prev.filter(a => a.progress < 1));
      setActiveRegions(prev => prev.filter(r => Date.now() - r.timestamp < 4000));
    }, 100);

    return () => clearInterval(cleanupInterval);
  }, []);

  useEffect(() => {
    let lastTime = Date.now();
    
    const animate = () => {
      const now = Date.now();
      const delta = (now - lastTime) / 1000;
      lastTime = now;
      
      setAttacks(prev => 
        prev.map(attack => ({
          ...attack,
          progress: Math.min(attack.progress + delta * 0.6, 1),
        }))
      );
      
      animationRef.current = requestAnimationFrame(animate);
    };
    
    animationRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationRef.current);
  }, []);

  useEffect(() => {
    if (!canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;

    let animFrame;

    const render = () => {
      // Clear with subtle fade
      ctx.fillStyle = 'rgba(5, 5, 5, 0.15)';
      ctx.fillRect(0, 0, width, height);

      // Draw grid
      ctx.strokeStyle = 'rgba(26, 26, 26, 0.8)';
      ctx.lineWidth = 1;
      for (let i = 0; i <= 6; i++) {
        ctx.beginPath();
        ctx.moveTo(0, (height / 6) * i);
        ctx.lineTo(width, (height / 6) * i);
        ctx.stroke();
      }
      for (let i = 0; i <= 12; i++) {
        ctx.beginPath();
        ctx.moveTo((width / 12) * i, 0);
        ctx.lineTo((width / 12) * i, height);
        ctx.stroke();
      }

      // Draw continents
      ctx.fillStyle = 'rgba(0, 229, 255, 0.05)';
      ctx.strokeStyle = 'rgba(0, 229, 255, 0.3)';
      ctx.lineWidth = 1.5;

      const continents = [
        // North America
        [[0.12, 0.25], [0.28, 0.22], [0.30, 0.32], [0.25, 0.42], [0.18, 0.48], [0.10, 0.40], [0.08, 0.30]],
        // South America
        [[0.25, 0.52], [0.32, 0.55], [0.33, 0.70], [0.28, 0.82], [0.24, 0.78], [0.22, 0.60]],
        // Europe
        [[0.46, 0.22], [0.58, 0.20], [0.60, 0.32], [0.55, 0.40], [0.48, 0.38], [0.45, 0.30]],
        // Africa
        [[0.48, 0.42], [0.58, 0.42], [0.60, 0.55], [0.56, 0.70], [0.50, 0.72], [0.46, 0.60], [0.46, 0.48]],
        // Asia
        [[0.60, 0.20], [0.85, 0.22], [0.88, 0.35], [0.82, 0.45], [0.72, 0.50], [0.65, 0.45], [0.62, 0.35]],
        // Australia
        [[0.80, 0.65], [0.90, 0.65], [0.92, 0.75], [0.85, 0.78], [0.80, 0.72]],
      ];

      continents.forEach(points => {
        ctx.beginPath();
        points.forEach((p, i) => {
          const x = p[0] * width;
          const y = p[1] * height;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      });

      // Radar sweep effect
      const targetX = target.x * width;
      const targetY = target.y * height;
      const sweepAngle = (Date.now() / 1000) % (Math.PI * 2);
      const sweepGradient = ctx.createRadialGradient(targetX, targetY, 0, targetX, targetY, 300);
      sweepGradient.addColorStop(0, 'rgba(0, 229, 255, 0)');
      sweepGradient.addColorStop(0.7, 'rgba(0, 229, 255, 0.02)');
      sweepGradient.addColorStop(1, 'rgba(0, 229, 255, 0)');
      ctx.fillStyle = sweepGradient;
      ctx.beginPath();
      ctx.moveTo(targetX, targetY);
      ctx.arc(targetX, targetY, 300, sweepAngle - 0.4, sweepAngle);
      ctx.closePath();
      ctx.fill();

      // Radar rings
      for (let i = 1; i <= 3; i++) {
        ctx.strokeStyle = `rgba(0, 229, 255, ${0.08 / i})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(targetX, targetY, 60 * i, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Active regions
      activeRegions.forEach(region => {
        const x = region.x * width;
        const y = region.y * height;
        const age = Date.now() - region.timestamp;
        const opacity = Math.max(0, 1 - age / 4000);
        const color = region.isCritical ? '255, 59, 48' : '255, 159, 10';
        
        // Pulsing outer ring
        const pulseSize = 15 + Math.sin(Date.now() / 200) * 5;
        ctx.strokeStyle = `rgba(${color}, ${opacity * 0.4})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(x, y, pulseSize, 0, Math.PI * 2);
        ctx.stroke();
        
        // Glow
        const gradient = ctx.createRadialGradient(x, y, 0, x, y, 40);
        gradient.addColorStop(0, `rgba(${color}, ${opacity * 0.6})`);
        gradient.addColorStop(1, `rgba(${color}, 0)`);
        ctx.fillStyle = gradient;
        ctx.fillRect(x - 40, y - 40, 80, 80);
        
        // Center
        ctx.fillStyle = `rgba(${color}, ${opacity})`;
        ctx.beginPath();
        ctx.arc(x, y, 3, 0, Math.PI * 2);
        ctx.fill();
        
        // Label
        if (opacity > 0.5) {
          ctx.fillStyle = `rgba(${color}, ${opacity})`;
          ctx.font = '10px JetBrains Mono';
          ctx.fillText(region.country, x + 8, y - 8);
        }
      });

      // Attack lines
      attacks.forEach(attack => {
        const startX = attack.origin.x * width;
        const startY = attack.origin.y * height;
        const endX = targetX;
        const endY = targetY;
        
        const controlX = (startX + endX) / 2;
        const controlY = Math.min(startY, endY) - 60;
        
        const color = attack.isCritical ? '255, 59, 48' : '255, 159, 10';
        
        // Trail
        ctx.strokeStyle = `rgba(${color}, ${(1 - attack.progress) * 0.6})`;
        ctx.lineWidth = attack.isCritical ? 2 : 1;
        ctx.beginPath();
        ctx.moveTo(startX, startY);
        
        for (let t = 0; t <= attack.progress; t += 0.02) {
          const x = Math.pow(1-t, 2) * startX + 2 * (1-t) * t * controlX + Math.pow(t, 2) * endX;
          const y = Math.pow(1-t, 2) * startY + 2 * (1-t) * t * controlY + Math.pow(t, 2) * endY;
          ctx.lineTo(x, y);
        }
        ctx.stroke();
        
        // Moving particle
        if (attack.progress < 0.98) {
          const t = attack.progress;
          const currentX = Math.pow(1-t, 2) * startX + 2 * (1-t) * t * controlX + Math.pow(t, 2) * endX;
          const currentY = Math.pow(1-t, 2) * startY + 2 * (1-t) * t * controlY + Math.pow(t, 2) * endY;
          
          const gradient = ctx.createRadialGradient(currentX, currentY, 0, currentX, currentY, 10);
          gradient.addColorStop(0, `rgba(${color}, 1)`);
          gradient.addColorStop(0.5, `rgba(${color}, 0.5)`);
          gradient.addColorStop(1, `rgba(${color}, 0)`);
          ctx.fillStyle = gradient;
          ctx.beginPath();
          ctx.arc(currentX, currentY, 8, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      // Target
      const pulseRadius = 20 + Math.sin(Date.now() / 300) * 5;
      const targetGradient = ctx.createRadialGradient(targetX, targetY, 0, targetX, targetY, pulseRadius);
      targetGradient.addColorStop(0, 'rgba(0, 229, 255, 0.5)');
      targetGradient.addColorStop(1, 'rgba(0, 229, 255, 0)');
      ctx.fillStyle = targetGradient;
      ctx.beginPath();
      ctx.arc(targetX, targetY, pulseRadius, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.fillStyle = '#00E5FF';
      ctx.beginPath();
      ctx.arc(targetX, targetY, 4, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.strokeStyle = '#00E5FF';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(targetX, targetY, 12, 0, Math.PI * 2);
      ctx.stroke();
      
      // Crosshair
      ctx.beginPath();
      ctx.moveTo(targetX - 18, targetY);
      ctx.lineTo(targetX - 8, targetY);
      ctx.moveTo(targetX + 8, targetY);
      ctx.lineTo(targetX + 18, targetY);
      ctx.moveTo(targetX, targetY - 18);
      ctx.lineTo(targetX, targetY - 8);
      ctx.moveTo(targetX, targetY + 8);
      ctx.lineTo(targetX, targetY + 18);
      ctx.stroke();

      animFrame = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animFrame);
  }, [attacks, activeRegions]);

  return (
    <div className="bg-[#0A0A0A] border border-[#1A1A1A] rounded-sm" data-testid="threat-heatmap">
      <div className="h-12 border-b border-[#1A1A1A] px-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Globe className="w-4 h-4 text-cyber-cyan" />
          <span className="text-xs uppercase tracking-[0.2em] text-zinc-500 font-mono">GLOBAL THREAT MAP</span>
        </div>
        <div className="flex items-center gap-4">
          {simulationActive && (
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-alert-red animate-pulse" />
              <span className="text-xs font-mono text-alert-red font-medium">UNDER ATTACK</span>
            </div>
          )}
          <div className="flex items-center gap-2">
            <Radar className="w-3 h-3 text-cyber-cyan animate-spin" style={{ animationDuration: '3s' }} />
            <span className="text-xs font-mono text-zinc-400">
              {attacks.filter(a => a.progress < 1).length} ACTIVE
            </span>
          </div>
        </div>
      </div>
      
      <div className="relative">
        <canvas 
          ref={canvasRef} 
          width={1200} 
          height={400}
          className="w-full h-[400px]"
        />
        
        <div className="absolute bottom-4 left-4 bg-black/70 backdrop-blur-md border border-[#1A1A1A] rounded-sm p-3 space-y-2">
          <div className="flex items-center gap-2 text-xs font-mono">
            <div className="w-3 h-3 rounded-full bg-cyber-cyan glow-cyan" />
            <span className="text-zinc-400">Protected System</span>
          </div>
          <div className="flex items-center gap-2 text-xs font-mono">
            <div className="w-3 h-0.5 bg-warning-amber" />
            <span className="text-zinc-400">Incoming Attack</span>
          </div>
          <div className="flex items-center gap-2 text-xs font-mono">
            <div className="w-3 h-0.5 bg-alert-red" />
            <span className="text-zinc-400">Critical Threat</span>
          </div>
        </div>
        
        {simulationActive && attacks.length > 5 && (
          <div className="absolute top-4 right-4 bg-red-500/10 backdrop-blur-md border border-alert-red rounded-sm p-3">
            <div className="text-center">
              <p className="text-2xl font-mono font-bold text-alert-red">
                {attacks.filter(a => a.progress < 1).length}
              </p>
              <p className="text-xs uppercase tracking-wider text-zinc-400 font-mono">
                Active Threats
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ThreatHeatmap;
