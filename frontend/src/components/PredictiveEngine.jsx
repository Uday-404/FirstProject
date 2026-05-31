import { Target, Clock, AlertTriangle } from 'lucide-react';
import { motion } from 'framer-motion';

const PredictiveEngine = ({ metrics }) => {
  const attackProb = metrics?.attack_probability || 0;
  const impactTime = metrics?.predicted_impact_time || 0;
  const infectedNodes = metrics?.infected_nodes || 0;
  const totalNodes = metrics?.total_nodes || 100;

  const getProbabilityLevel = () => {
    if (attackProb > 0.7) return { text: 'IMMINENT', color: 'text-alert-red' };
    if (attackProb > 0.5) return { text: 'HIGH', color: 'text-warning-amber' };
    if (attackProb > 0.3) return { text: 'MODERATE', color: 'text-cyber-cyan' };
    return { text: 'LOW', color: 'text-emerald' };
  };

  const level = getProbabilityLevel();

  return (
    <div className="bg-[#0A0A0A] border border-[#1A1A1A] rounded-sm p-4" data-testid="predictive-engine">
      <div className="flex items-center gap-2 mb-4">
        <Target className="w-4 h-4 text-cyber-cyan" />
        <span className="text-xs uppercase tracking-[0.2em] text-zinc-500 font-mono">PREDICTIVE ENGINE</span>
      </div>
      
      <div className="space-y-4">
        <div className="text-center py-4">
          <motion.div
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="mb-2"
          >
            <span className={`text-4xl font-mono font-medium ${level.color}`}>
              {(attackProb * 100).toFixed(0)}%
            </span>
          </motion.div>
          <p className="text-xs uppercase tracking-[0.2em] text-zinc-500 font-mono mb-1">
            Attack Probability
          </p>
          <p className={`text-sm font-mono font-medium ${level.color}`}>
            {level.text}
          </p>
        </div>
        
        <div className="space-y-3 pt-3 border-t border-[#1A1A1A]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-zinc-500" />
              <span className="text-xs text-zinc-400 font-mono">Time to Impact</span>
            </div>
            <span className="text-xs font-mono text-white font-medium">
              {impactTime < 60 ? `${impactTime}m` : `${(impactTime / 60).toFixed(1)}h`}
            </span>
          </div>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-zinc-500" />
              <span className="text-xs text-zinc-400 font-mono">Exposed Nodes</span>
            </div>
            <span className="text-xs font-mono text-white font-medium">
              {infectedNodes}/{totalNodes}
            </span>
          </div>
          
          <div>
            <div className="flex items-center justify-between text-xs font-mono mb-1">
              <span className="text-zinc-400">Spread Probability</span>
              <span className="text-zinc-300">{((infectedNodes / totalNodes) * 100).toFixed(0)}%</span>
            </div>
            <div className="h-1 bg-[#1A1A1A] rounded-full overflow-hidden">
              <div 
                className={`h-full transition-all duration-500 ${
                  (infectedNodes / totalNodes) > 0.3 ? 'bg-alert-red' : 'bg-warning-amber'
                }`}
                style={{ width: `${(infectedNodes / totalNodes) * 100}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PredictiveEngine;
