import { Lightbulb, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const ExplainableAI = ({ threats }) => {
  return (
    <div className="bg-[#0A0A0A] border border-[#1A1A1A] rounded-sm p-4" data-testid="explainable-ai">
      <div className="flex items-center gap-2 mb-4">
        <Lightbulb className="w-4 h-4 text-cyber-cyan" />
        <span className="text-xs uppercase tracking-[0.2em] text-zinc-500 font-mono">AI EXPLANATIONS</span>
      </div>
      
      <div className="space-y-3 max-h-[300px] overflow-y-auto">
        <AnimatePresence>
          {threats.length === 0 ? (
            <div className="text-center py-8 text-xs text-zinc-500 font-mono">
              No threats detected
            </div>
          ) : (
            threats.map((threat) => (
              <motion.div
                key={threat.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="p-3 bg-[#050505] border border-[#1A1A1A] rounded-sm"
              >
                <div className="flex items-start gap-2 mb-2">
                  <AlertCircle className={`w-4 h-4 flex-shrink-0 mt-0.5 ${
                    threat.severity === 'critical' ? 'text-alert-red' :
                    threat.severity === 'high' ? 'text-warning-amber' :
                    'text-cyber-cyan'
                  }`} />
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-mono font-medium text-white uppercase">
                        {threat.threat_type.replace('_', ' ')}
                      </span>
                      <span className="text-xs font-mono text-zinc-500">
                        {(threat.confidence * 100).toFixed(0)}%
                      </span>
                    </div>
                    <p className="text-xs text-zinc-400 leading-relaxed">
                      {threat.explanation}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default ExplainableAI;
