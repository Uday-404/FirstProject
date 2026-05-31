import { Brain, TrendingUp } from 'lucide-react';
import { CircularProgressbar, buildStyles } from 'react-circular-progressbar';
import 'react-circular-progressbar/dist/styles.css';

const AnomalyDetector = ({ metrics }) => {
  const confidence = metrics?.threat_confidence || 0;
  const anomalyScore = metrics?.anomaly_score || 0;

  const getConfidenceColor = () => {
    if (confidence > 0.7) return '#FF3B30';
    if (confidence > 0.5) return '#FF9F0A';
    return '#00E5FF';
  };

  return (
    <div className="bg-[#0A0A0A] border border-[#1A1A1A] rounded-sm p-4" data-testid="anomaly-detector">
      <div className="flex items-center gap-2 mb-4">
        <Brain className="w-4 h-4 text-cyber-cyan" />
        <span className="text-xs uppercase tracking-[0.2em] text-zinc-500 font-mono">AI ANOMALY ENGINE</span>
      </div>
      
      <div className="space-y-4">
        <div className="flex items-center justify-center py-4">
          <div className="w-32 h-32">
            <CircularProgressbar
              value={confidence * 100}
              text={`${(confidence * 100).toFixed(0)}%`}
              styles={buildStyles({
                textColor: getConfidenceColor(),
                pathColor: getConfidenceColor(),
                trailColor: '#1A1A1A',
                textSize: '20px',
              })}
            />
          </div>
        </div>
        
        <div className="text-center">
          <p className="text-xs uppercase tracking-[0.2em] text-zinc-500 font-mono mb-1">Threat Confidence</p>
          <p className="text-lg font-mono font-medium" style={{ color: getConfidenceColor() }}>
            {confidence > 0.7 ? 'HIGH' : confidence > 0.5 ? 'MEDIUM' : 'LOW'}
          </p>
        </div>
        
        <div className="space-y-2">
          <div>
            <div className="flex items-center justify-between text-xs font-mono mb-1">
              <span className="text-zinc-400">Anomaly Score</span>
              <span className="text-zinc-300">{(anomalyScore * 100).toFixed(0)}%</span>
            </div>
            <div className="h-1 bg-[#1A1A1A] rounded-full overflow-hidden">
              <div 
                className="h-full bg-cyber-cyan transition-all duration-500"
                style={{ width: `${anomalyScore * 100}%` }}
              />
            </div>
          </div>
          
          <div>
            <div className="flex items-center justify-between text-xs font-mono mb-1">
              <span className="text-zinc-400">Attack Probability</span>
              <span className="text-zinc-300">{((metrics?.attack_probability || 0) * 100).toFixed(0)}%</span>
            </div>
            <div className="h-1 bg-[#1A1A1A] rounded-full overflow-hidden">
              <div 
                className="h-full bg-warning-amber transition-all duration-500"
                style={{ width: `${(metrics?.attack_probability || 0) * 100}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnomalyDetector;
