import { useEffect, useState } from 'react';
import { Cpu, HardDrive, Network as NetworkIcon, Server } from 'lucide-react';

const SystemMonitor = ({ simulationActive }) => {
  const [stats, setStats] = useState({
    cpu: 18,
    memory: 42,
    network: 28,
    disk: 35,
  });

  useEffect(() => {
    const interval = setInterval(() => {
      if (simulationActive) {
        setStats({
          cpu: 60 + Math.random() * 35,
          memory: 70 + Math.random() * 25,
          network: 85 + Math.random() * 15,
          disk: 55 + Math.random() * 30,
        });
      } else {
        setStats({
          cpu: 15 + Math.random() * 15,
          memory: 35 + Math.random() * 15,
          network: 20 + Math.random() * 20,
          disk: 30 + Math.random() * 10,
        });
      }
    }, 1500);

    return () => clearInterval(interval);
  }, [simulationActive]);

  const getColor = (val) => {
    if (val > 80) return 'text-alert-red';
    if (val > 60) return 'text-warning-amber';
    return 'text-emerald';
  };

  const metrics = [
    { label: 'CPU LOAD', value: stats.cpu, icon: Cpu },
    { label: 'MEMORY', value: stats.memory, icon: Server },
    { label: 'NETWORK I/O', value: stats.network, icon: NetworkIcon },
    { label: 'DISK USAGE', value: stats.disk, icon: HardDrive },
  ];

  return (
    <div className="bg-[#0A0A0A] border border-[#1A1A1A] rounded-sm p-4" data-testid="system-monitor">
      <div className="flex items-center gap-2 mb-4">
        <Server className="w-4 h-4 text-cyber-cyan" />
        <span className="text-xs uppercase tracking-[0.2em] text-zinc-500 font-mono">SYSTEM HEALTH</span>
      </div>
      
      <div className="space-y-3">
        {metrics.map((metric) => {
          const colorClass = getColor(metric.value);
          const Icon = metric.icon;
          
          return (
            <div key={metric.label}>
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-2">
                  <Icon className={`w-3 h-3 ${colorClass}`} />
                  <span className="text-[10px] uppercase tracking-wider text-zinc-500 font-mono">
                    {metric.label}
                  </span>
                </div>
                <span className={`text-xs font-mono font-medium ${colorClass}`}>
                  {metric.value.toFixed(0)}%
                </span>
              </div>
              
              <div className="flex gap-0.5 h-2">
                {Array.from({ length: 20 }).map((_, i) => {
                  const segmentValue = (i + 1) * 5;
                  const isFilled = metric.value >= segmentValue;
                  let segColor = 'bg-[#1A1A1A]';
                  
                  if (isFilled) {
                    if (segmentValue > 80) segColor = 'bg-alert-red';
                    else if (segmentValue > 60) segColor = 'bg-warning-amber';
                    else segColor = 'bg-emerald';
                  }
                  
                  return (
                    <div
                      key={`${metric.label}-seg-${i}`}
                      className={`flex-1 ${segColor} transition-colors duration-300`}
                    />
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
      
      {simulationActive && stats.cpu > 80 && (
        <div className="mt-4 p-2 bg-red-500/10 border border-alert-red/40 rounded-sm">
          <p className="text-[10px] font-mono text-alert-red uppercase tracking-wider">
            ⚠ Resource exhaustion detected
          </p>
        </div>
      )}
    </div>
  );
};

export default SystemMonitor;
