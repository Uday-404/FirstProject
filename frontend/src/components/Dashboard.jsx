import { useState, useEffect } from 'react';
import Header from './Header';
import PacketMonitor from './PacketMonitor';
import ThreatHeatmap from './ThreatHeatmap';
import NetworkGraph from './NetworkGraph';
import AnomalyDetector from './AnomalyDetector';
import ExplainableAI from './ExplainableAI';
import BehavioralIntelligence from './BehavioralIntelligence';
import SimulationControls from './SimulationControls';
import AICopilot from './AICopilot';
import PredictiveEngine from './PredictiveEngine';
import ArchitectureSection from './ArchitectureSection';
import IncidentFeed from './IncidentFeed';
import SystemMonitor from './SystemMonitor';
import axios from 'axios';
import { motion } from 'framer-motion';
import { Shield, Zap, Eye } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Dashboard = () => {
  const [metrics, setMetrics] = useState(null);
  const [simulationActive, setSimulationActive] = useState(false);
  const [threatEvents, setThreatEvents] = useState([]);

  useEffect(() => {
    fetchMetrics();
    const interval = setInterval(fetchMetrics, 5000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- fetchMetrics is stable; intended to run once on mount
  }, []);

  const fetchMetrics = async () => {
    try {
      const response = await axios.get(`${API}/metrics`);
      setMetrics(response.data);
    } catch (error) {
      if (process.env.NODE_ENV === 'development') {
        // eslint-disable-next-line no-console
        console.error('Failed to fetch metrics:', error);
      }
    }
  };

  const handleSimulationChange = (active) => {
    setSimulationActive(active);
    fetchMetrics();
  };

  const handleThreatDetected = (threat) => {
    setThreatEvents(prev => [threat, ...prev].slice(0, 5));
  };

  return (
    <div className="min-h-screen bg-[#050505]" data-testid="dashboard-main">
      <Header metrics={metrics} />
      
      {/* Hero Section with Stats */}
      <div className="relative border-b border-[#1A1A1A] overflow-hidden">
        {/* Animated grid background */}
        <div className="absolute inset-0 opacity-20" style={{
          backgroundImage: 'linear-gradient(rgba(0, 229, 255, 0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(0, 229, 255, 0.05) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }} />
        
        <div className="relative max-w-[1600px] mx-auto px-6 py-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6"
          >
            <div>
              <div className="flex items-center gap-2 mb-3">
                <div className="w-2 h-2 rounded-full bg-emerald animate-pulse" />
                <span className="text-xs uppercase tracking-[0.3em] text-emerald font-mono">
                  AI DEFENSE ACTIVE
                </span>
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-medium tracking-tighter text-white mb-3 font-mono">
                GhostNet<span className="text-cyber-cyan">.</span>AI
              </h1>
              <p className="text-sm text-zinc-400 max-w-xl">
                Predict cyber threats before they strike. Real-time behavioral intelligence powered by explainable AI.
              </p>
            </div>
            
            <div className="grid grid-cols-3 gap-0 border border-[#1A1A1A]">
              <div className="p-4 border-r border-[#1A1A1A] min-w-[120px]">
                <div className="flex items-center gap-1.5 mb-1">
                  <Shield className="w-3 h-3 text-cyber-cyan" />
                  <span className="text-[10px] uppercase tracking-wider text-zinc-500 font-mono">Risk</span>
                </div>
                <p className={`text-xl font-mono font-medium ${
                  metrics?.threat_confidence > 0.7 ? 'text-alert-red' : 
                  metrics?.threat_confidence > 0.4 ? 'text-warning-amber' : 'text-emerald'
                }`}>
                  {metrics?.threat_confidence > 0.7 ? 'HIGH' : metrics?.threat_confidence > 0.4 ? 'MED' : 'LOW'}
                </p>
              </div>
              <div className="p-4 border-r border-[#1A1A1A] min-w-[120px]">
                <div className="flex items-center gap-1.5 mb-1">
                  <Zap className="w-3 h-3 text-cyber-cyan" />
                  <span className="text-[10px] uppercase tracking-wider text-zinc-500 font-mono">Throughput</span>
                </div>
                <p className="text-xl font-mono font-medium text-white">
                  {metrics?.current_traffic || 0}
                  <span className="text-xs text-zinc-500 ml-1">p/s</span>
                </p>
              </div>
              <div className="p-4 min-w-[120px]">
                <div className="flex items-center gap-1.5 mb-1">
                  <Eye className="w-3 h-3 text-cyber-cyan" />
                  <span className="text-[10px] uppercase tracking-wider text-zinc-500 font-mono">Nodes</span>
                </div>
                <p className="text-xl font-mono font-medium text-white">
                  {(metrics?.total_nodes || 100) - (metrics?.infected_nodes || 0)}
                  <span className="text-xs text-zinc-500 ml-1">/{metrics?.total_nodes || 100}</span>
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Main Dashboard Grid */}
      <div className="max-w-[1600px] mx-auto p-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          
          {/* Left Column - Packet Monitor & Incident Feed */}
          <div className="lg:col-span-3 space-y-4">
            <PacketMonitor onThreatDetected={handleThreatDetected} />
          </div>

          {/* Center Column - Main Visuals */}
          <div className="lg:col-span-6 space-y-4">
            <ThreatHeatmap simulationActive={simulationActive} />
            <NetworkGraph simulationActive={simulationActive} />
            <BehavioralIntelligence metrics={metrics} />
          </div>

          {/* Right Column - AI & Controls */}
          <div className="lg:col-span-3 space-y-4">
            <PredictiveEngine metrics={metrics} />
            <AnomalyDetector metrics={metrics} />
            <SystemMonitor simulationActive={simulationActive} />
            <ExplainableAI threats={threatEvents} />
            <IncidentFeed simulationActive={simulationActive} />
            <SimulationControls 
              onSimulationChange={handleSimulationChange}
              simulationActive={simulationActive}
            />
          </div>
        </div>
      </div>

      {/* Architecture & Future Scope Section */}
      <ArchitectureSection />

      {/* AI Copilot - Floating */}
      <AICopilot />
    </div>
  );
};

export default Dashboard;
