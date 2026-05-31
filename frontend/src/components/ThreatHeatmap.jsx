import { useEffect, useState, useRef } from 'react';
import { Globe, AlertTriangle, MapPin } from 'lucide-react';

const ThreatHeatmap = ({ simulationActive }) => {
  const canvasRef = useRef(null);
  const [attacks, setAttacks] = useState([]);
  const [activeRegions, setActiveRegions] = useState([]);

  // Major cities/regions coordinates for attack origins
  const attackOrigins = [
    { name: 'Beijing', x: 0.72, y: 0.35, country: 'CN' },
    { name: 'Moscow', x: 0.62, y: 0.28, country: 'RU' },
    { name: 'London', x: 0.49, y: 0.30, country: 'UK' },
    { name: 'New York', x: 0.23, y: 0.35, country: 'US' },
    { name: 'São Paulo', x: 0.30, y: 0.65, country: 'BR' },
    { name: 'Mumbai', x: 0.68, y: 0.50, country: 'IN' },
    { name: 'Tokyo', x: 0.82, y: 0.36, country: 'JP' },
    { name: 'Sydney', x: 0.85, y: 0.72, country: 'AU' },
    { name: 'Lagos', x: 0.52, y: 0.55, country: 'NG' },
    { name: 'Dubai', x: 0.63, y: 0.48, country: 'AE' },
  ];

  // Target location (center of map - representing user's location)
  const target = { x: 0.5, y: 0.5 };

  useEffect(() => {
    const interval = setInterval(() => {
      // Generate new attack
      const origin = attackOrigins[Math.floor(Math.random() * attackOrigins.length)];
      const isThreat = simulationActive ? Math.random() > 0.3 : Math.random() > 0.8;
      
      if (isThreat) {
        const newAttack = {
          id: Date.now() + Math.random(),
          origin,
          progress: 0,
          isCritical: simulationActive && Math.random() > 0.5,
        };
        
        setAttacks(prev => [...prev, newAttack]);
        
        // Highlight active region
        setActiveRegions(prev => {
          const filtered = prev.filter(r => r.name !== origin.name);
          return [...filtered, { ...origin, timestamp: Date.now() }];
        });
      }
    }, simulationActive ? 300 : 1500);

    return () => clearInterval(interval);
  }, [simulationActive]);

  useEffect(() => {
    // Clean up old attacks and regions
    const cleanupInterval = setInterval(() => {
      setAttacks(prev => prev.filter(a => a.progress < 1));
      setActiveRegions(prev => prev.filter(r => Date.now() - r.timestamp < 3000));
    }, 100);

    return () => clearInterval(cleanupInterval);
  }, []);

  useEffect(() => {
    // Animate attacks
    const animationInterval = setInterval(() => {
      setAttacks(prev => 
        prev.map(attack => ({
          ...attack,
          progress: Math.min(attack.progress + 0.015, 1),
        }))
      );
    }, 30);

    return () => clearInterval(animationInterval);
  }, []);

  useEffect(() => {
    if (!canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;

    // Clear canvas
    ctx.fillStyle = '#050505';
    ctx.fillRect(0, 0, width, height);

    // Draw world map grid
    ctx.strokeStyle = '#1A1A1A';
    ctx.lineWidth = 1;
    
    // Latitude lines
    for (let i = 0; i <= 6; i++) {
      ctx.beginPath();
      ctx.moveTo(0, (height / 6) * i);
      ctx.lineTo(width, (height / 6) * i);
      ctx.stroke();
    }
    
    // Longitude lines
    for (let i = 0; i <= 10; i++) {
      ctx.beginPath();
      ctx.moveTo((width / 10) * i, 0);
      ctx.lineTo((width / 10) * i, height);
      ctx.stroke();
    }

    // Draw simplified world map continents
    ctx.fillStyle = 'rgba(0, 229, 255, 0.04)';
    ctx.strokeStyle = 'rgba(0, 229, 255, 0.25)';
    ctx.lineWidth = 1;

    // North America
    ctx.beginPath();
    ctx.moveTo(width * 0.12, height * 0.25);
    ctx.lineTo(width * 0.28, height * 0.22);
    ctx.lineTo(width * 0.30, height * 0.32);
    ctx.lineTo(width * 0.25, height * 0.42);
    ctx.lineTo(width * 0.18, height * 0.48);
    ctx.lineTo(width * 0.10, height * 0.40);
    ctx.lineTo(width * 0.08, height * 0.30);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // South America
    ctx.beginPath();
    ctx.moveTo(width * 0.25, height * 0.52);
    ctx.lineTo(width * 0.32, height * 0.55);
    ctx.lineTo(width * 0.33, height * 0.70);
    ctx.lineTo(width * 0.28, height * 0.82);
    ctx.lineTo(width * 0.24, height * 0.78);
    ctx.lineTo(width * 0.22, height * 0.60);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Europe
    ctx.beginPath();
    ctx.moveTo(width * 0.46, height * 0.22);
    ctx.lineTo(width * 0.58, height * 0.20);
    ctx.lineTo(width * 0.60, height * 0.32);
    ctx.lineTo(width * 0.55, height * 0.40);
    ctx.lineTo(width * 0.48, height * 0.38);
    ctx.lineTo(width * 0.45, height * 0.30);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Africa
    ctx.beginPath();
    ctx.moveTo(width * 0.48, height * 0.42);
    ctx.lineTo(width * 0.58, height * 0.42);
    ctx.lineTo(width * 0.60, height * 0.55);
    ctx.lineTo(width * 0.56, height * 0.70);
    ctx.lineTo(width * 0.50, height * 0.72);
    ctx.lineTo(width * 0.46, height * 0.60);
    ctx.lineTo(width * 0.46, height * 0.48);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Asia
    ctx.beginPath();
    ctx.moveTo(width * 0.60, height * 0.20);
    ctx.lineTo(width * 0.85, height * 0.22);
    ctx.lineTo(width * 0.88, height * 0.35);
    ctx.lineTo(width * 0.82, height * 0.45);
    ctx.lineTo(width * 0.72, height * 0.50);
    ctx.lineTo(width * 0.65, height * 0.45);
    ctx.lineTo(width * 0.62, height * 0.35);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Australia
    ctx.beginPath();
    ctx.moveTo(width * 0.80, height * 0.65);
    ctx.lineTo(width * 0.90, height * 0.65);
    ctx.lineTo(width * 0.92, height * 0.75);
    ctx.lineTo(width * 0.85, height * 0.78);
    ctx.lineTo(width * 0.80, height * 0.72);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Draw active regions (glowing circles)
    activeRegions.forEach(region => {
      const x = region.x * width;
      const y = region.y * height;
      const age = Date.now() - region.timestamp;
      const opacity = Math.max(0, 1 - age / 3000);
      
      // Outer glow
      const gradient = ctx.createRadialGradient(x, y, 0, x, y, 30);
      gradient.addColorStop(0, `rgba(255, 59, 48, ${opacity * 0.5})`);
      gradient.addColorStop(1, 'rgba(255, 59, 48, 0)');
      ctx.fillStyle = gradient;
      ctx.fillRect(x - 30, y - 30, 60, 60);
      
      // Center dot
      ctx.fillStyle = `rgba(255, 59, 48, ${opacity})`;
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, Math.PI * 2);
      ctx.fill();
    });

    // Draw attack lines
    attacks.forEach(attack => {
      const startX = attack.origin.x * width;
      const startY = attack.origin.y * height;
      const endX = target.x * width;
      const endY = target.y * height;
      
      const currentX = startX + (endX - startX) * attack.progress;
      const currentY = startY + (endY - startY) * attack.progress;
      
      // Draw bezier curve for attack path
      const controlX = (startX + endX) / 2;
      const controlY = Math.min(startY, endY) - 50;
      
      ctx.strokeStyle = attack.isCritical ? '#FF3B30' : '#FF9F0A';
      ctx.lineWidth = attack.isCritical ? 2 : 1;
      ctx.globalAlpha = 1 - attack.progress;
      
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      
      // Draw partial curve based on progress
      for (let t = 0; t <= attack.progress; t += 0.02) {
        const x = Math.pow(1-t, 2) * startX + 2 * (1-t) * t * controlX + Math.pow(t, 2) * endX;
        const y = Math.pow(1-t, 2) * startY + 2 * (1-t) * t * controlY + Math.pow(t, 2) * endY;
        ctx.lineTo(x, y);
      }
      
      ctx.stroke();
      ctx.globalAlpha = 1;
      
      // Draw moving particle
      if (attack.progress < 0.95) {
        const gradient = ctx.createRadialGradient(currentX, currentY, 0, currentX, currentY, 8);
        gradient.addColorStop(0, attack.isCritical ? '#FF3B30' : '#FF9F0A');
        gradient.addColorStop(1, 'rgba(255, 59, 48, 0)');
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(currentX, currentY, 6, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // Draw target (center)
    const targetX = target.x * width;
    const targetY = target.y * height;
    
    // Pulsing effect
    const pulseRadius = 20 + Math.sin(Date.now() / 200) * 5;
    const gradient = ctx.createRadialGradient(targetX, targetY, 0, targetX, targetY, pulseRadius);
    gradient.addColorStop(0, 'rgba(0, 229, 255, 0.3)');
    gradient.addColorStop(1, 'rgba(0, 229, 255, 0)');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(targetX, targetY, pulseRadius, 0, Math.PI * 2);
    ctx.fill();
    
    // Target center
    ctx.fillStyle = '#00E5FF';
    ctx.beginPath();
    ctx.arc(targetX, targetY, 6, 0, Math.PI * 2);
    ctx.fill();
    
    // Target crosshair
    ctx.strokeStyle = '#00E5FF';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(targetX, targetY, 15, 0, Math.PI * 2);
    ctx.stroke();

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
              <span className="text-xs font-mono text-alert-red">UNDER ATTACK</span>
            </div>
          )}
          <div className="flex items-center gap-2">
            <MapPin className="w-3 h-3 text-cyber-cyan" />
            <span className="text-xs font-mono text-zinc-400">
              {attacks.filter(a => a.progress < 1).length} active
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
          style={{ imageRendering: 'crisp-edges' }}
        />
        
        {/* Legend */}
        <div className="absolute bottom-4 left-4 bg-black/60 backdrop-blur-md border border-[#1A1A1A] rounded-sm p-3 space-y-2">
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
        
        {/* Active Attack Counter */}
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
