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
import axios from 'axios';
import { motion } from 'framer-motion';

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
  }, []);

  const fetchMetrics = async () => {
    try {
      const response = await axios.get(`${API}/metrics`);
      setMetrics(response.data);
    } catch (error) {
      console.error('Failed to fetch metrics:', error);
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
      
      {/* Hero Section */}
      <div className="border-b border-[#1A1A1A] px-6 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-[1600px] mx-auto"
        >
          <h1 className="text-4xl sm:text-5xl font-medium tracking-tighter text-white mb-2">
            GhostNet AI
          </h1>
          <p className="text-sm text-zinc-400">
            Predict Cyber Threats Before They Strike
          </p>
        </motion.div>
      </div>

      {/* Main Dashboard Grid */}
      <div className="max-w-[1600px] mx-auto p-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          
          {/* Left Column - Packet Monitor */}
          <div className="lg:col-span-3">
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
            <ExplainableAI threats={threatEvents} />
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
