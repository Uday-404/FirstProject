import { useState } from 'react';
import { Play, Square, Zap } from 'lucide-react';
import axios from 'axios';
import { Button } from './ui/button';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const SimulationControls = ({ onSimulationChange, simulationActive }) => {
  const [loading, setLoading] = useState(false);
  const [selectedType, setSelectedType] = useState('ddos');

  const simTypes = [
    { value: 'ddos', label: 'DDoS Attack', icon: '🌊' },
    { value: 'ransomware', label: 'Ransomware', icon: '🔒' },
    { value: 'insider', label: 'Insider Threat', icon: '👤' },
    { value: 'phishing', label: 'Phishing', icon: '🎣' },
  ];

  const startSimulation = async () => {
    setLoading(true);
    try {
      await axios.post(`${API}/simulation/start?sim_type=${selectedType}`);
      onSimulationChange(true);
    } catch (error) {
      if (process.env.NODE_ENV === 'development') {
        // eslint-disable-next-line no-console
        console.error('Failed to start simulation:', error);
      }
    } finally {
      setLoading(false);
    }
  };

  const stopSimulation = async () => {
    setLoading(true);
    try {
      await axios.post(`${API}/simulation/stop`);
      onSimulationChange(false);
    } catch (error) {
      if (process.env.NODE_ENV === 'development') {
        // eslint-disable-next-line no-console
        console.error('Failed to stop simulation:', error);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#0A0A0A] border border-[#1A1A1A] rounded-sm p-4" data-testid="simulation-controls">
      <div className="flex items-center gap-2 mb-4">
        <Zap className="w-4 h-4 text-cyber-cyan" />
        <span className="text-xs uppercase tracking-[0.2em] text-zinc-500 font-mono">ATTACK SIMULATOR</span>
      </div>
      
      {!simulationActive ? (
        <div className="space-y-3">
          <div className="space-y-2">
            {simTypes.map((type) => (
              <button
                key={type.value}
                onClick={() => setSelectedType(type.value)}
                className={`w-full p-3 text-left text-xs font-mono border rounded-sm transition-colors ${
                  selectedType === type.value
                    ? 'border-cyber-cyan bg-cyan-500/5 text-cyber-cyan'
                    : 'border-[#1A1A1A] hover:border-[#333333] text-zinc-400 hover:bg-[#141414]'
                }`}
                data-testid={`sim-type-${type.value}`}
              >
                <span className="mr-2">{type.icon}</span>
                {type.label}
              </button>
            ))}
          </div>
          
          <Button
            onClick={startSimulation}
            disabled={loading}
            className="w-full bg-[#050505] border border-cyber-cyan text-cyber-cyan hover:bg-cyan-500/10 rounded-sm h-10 text-xs font-mono uppercase tracking-wider"
            data-testid="start-simulation-btn"
          >
            <Play className="w-4 h-4 mr-2" />
            Start Simulation
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="p-4 bg-red-500/10 border border-alert-red rounded-sm">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-2 h-2 rounded-full bg-alert-red animate-pulse" />
              <span className="text-xs font-mono font-medium text-alert-red uppercase">Simulation Active</span>
            </div>
            <p className="text-xs text-zinc-400 font-mono">
              Simulating {simTypes.find(t => t.value === selectedType)?.label}
            </p>
          </div>
          
          <Button
            onClick={stopSimulation}
            disabled={loading}
            className="w-full bg-[#050505] border border-alert-red text-alert-red hover:bg-red-500/10 rounded-sm h-10 text-xs font-mono uppercase tracking-wider"
            data-testid="stop-simulation-btn"
          >
            <Square className="w-4 h-4 mr-2" />
            Stop Simulation
          </Button>
        </div>
      )}
    </div>
  );
};

export default SimulationControls;
