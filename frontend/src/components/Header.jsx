import { Activity, Shield, Zap } from 'lucide-react';

const Header = ({ metrics }) => {
  const getThreatLevel = () => {
    if (!metrics) return 'NORMAL';
    if (metrics.threat_confidence > 0.7) return 'CRITICAL';
    if (metrics.threat_confidence > 0.5) return 'HIGH';
    if (metrics.threat_confidence > 0.3) return 'MEDIUM';
    return 'NORMAL';
  };

  const getLevelColor = () => {
    const level = getThreatLevel();
    if (level === 'CRITICAL') return 'text-alert-red';
    if (level === 'HIGH') return 'text-warning-amber';
    if (level === 'MEDIUM') return 'text-cyber-cyan';
    return 'text-emerald';
  };

  return (
    <div className="sticky top-0 z-50 h-14 border-b border-[#1A1A1A] bg-[#050505]/95 backdrop-blur-sm" data-testid="header">
      <div className="h-full px-6 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-cyber-cyan" />
            <span className="font-mono text-sm font-medium text-white">GHOSTNET</span>
          </div>
          
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-emerald" />
            <span className="text-xs uppercase tracking-[0.2em] text-zinc-500 font-mono">ONLINE</span>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-warning-amber" />
            <span className="text-xs font-mono text-zinc-400">
              {metrics?.current_traffic || 0} pkt/s
            </span>
          </div>
          
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${getThreatLevel() === 'CRITICAL' ? 'bg-alert-red animate-pulse' : getLevelColor().replace('text-', 'bg-')}`} />
            <span className={`text-xs font-mono font-medium ${getLevelColor()}`} data-testid="threat-level">
              {getThreatLevel()}
            </span>
          </div>
          
          <span className="text-xs font-mono text-zinc-500">
            {new Date().toUTCString()}
          </span>
        </div>
      </div>
    </div>
  );
};

export default Header;
