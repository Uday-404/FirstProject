import { useEffect, useState } from 'react';
import { Clock, AlertOctagon, Eye, Skull } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const INCIDENT_TYPES = [
  { type: 'PORT_SCAN', icon: Eye, color: 'text-warning-amber', desc: 'Reconnaissance detected' },
  { type: 'BRUTE_FORCE', icon: AlertOctagon, color: 'text-alert-red', desc: 'Authentication attack' },
  { type: 'DATA_EXFIL', icon: Skull, color: 'text-alert-red', desc: 'Unusual outbound traffic' },
  { type: 'C2_BEACON', icon: AlertOctagon, color: 'text-alert-red', desc: 'Command & control activity' },
  { type: 'DNS_TUNNEL', icon: Eye, color: 'text-warning-amber', desc: 'Covert channel suspected' },
  { type: 'PRIVILEGE_ESC', icon: Skull, color: 'text-alert-red', desc: 'Privilege escalation attempt' },
  { type: 'CRYPTO_MINE', icon: AlertOctagon, color: 'text-warning-amber', desc: 'Cryptojacking detected' },
  { type: 'LATERAL_MOVE', icon: AlertOctagon, color: 'text-alert-red', desc: 'East-west traffic anomaly' },
];

const generateIP = () => {
  return `${Math.floor(Math.random() * 223) + 1}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`;
};

const IncidentFeed = ({ simulationActive }) => {
  const [incidents, setIncidents] = useState([]);

  useEffect(() => {
    const interval = setInterval(() => {
      const shouldAdd = simulationActive ? Math.random() > 0.2 : Math.random() > 0.7;
      
      if (shouldAdd) {
        const incident = INCIDENT_TYPES[Math.floor(Math.random() * INCIDENT_TYPES.length)];
        const newIncident = {
          id: Date.now() + Math.random(),
          ...incident,
          source: generateIP(),
          timestamp: new Date(),
          severity: incident.color === 'text-alert-red' ? 'CRITICAL' : 'WARNING',
        };
        
        setIncidents(prev => [newIncident, ...prev].slice(0, 15));
      }
    }, simulationActive ? 1500 : 4000);

    return () => clearInterval(interval);
  }, [simulationActive]);

  return (
    <div className="bg-[#0A0A0A] border border-[#1A1A1A] rounded-sm" data-testid="incident-feed">
      <div className="h-12 border-b border-[#1A1A1A] px-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-cyber-cyan" />
          <span className="text-xs uppercase tracking-[0.2em] text-zinc-500 font-mono">INCIDENT FEED</span>
        </div>
        <span className="text-xs font-mono text-zinc-500">{incidents.length} events</span>
      </div>
      
      <div className="max-h-[280px] overflow-y-auto">
        <AnimatePresence>
          {incidents.length === 0 ? (
            <div className="text-center py-12 text-xs text-zinc-600 font-mono">
              Monitoring network activity...
            </div>
          ) : (
            incidents.map((incident) => {
              const Icon = incident.icon;
              const timeStr = incident.timestamp.toLocaleTimeString('en-US', { hour12: false });
              
              return (
                <motion.div
                  key={incident.id}
                  initial={{ opacity: 0, x: -10, backgroundColor: 'rgba(255, 59, 48, 0.1)' }}
                  animate={{ opacity: 1, x: 0, backgroundColor: 'rgba(0, 0, 0, 0)' }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.5 }}
                  className="px-4 py-2.5 border-b border-[#1A1A1A] hover:bg-[#141414] transition-colors"
                >
                  <div className="flex items-start gap-3">
                    <Icon className={`w-4 h-4 flex-shrink-0 mt-0.5 ${incident.color}`} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className={`text-xs font-mono font-medium ${incident.color}`}>
                          {incident.type}
                        </span>
                        <span className="text-[10px] font-mono text-zinc-600">
                          {timeStr}
                        </span>
                      </div>
                      <p className="text-xs text-zinc-400 mb-1">{incident.desc}</p>
                      <p className="text-[10px] font-mono text-zinc-600">
                        src: {incident.source}
                      </p>
                    </div>
                  </div>
                </motion.div>
              );
            })
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default IncidentFeed;
