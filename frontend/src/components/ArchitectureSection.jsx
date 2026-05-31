import { Cpu, Database, Network, Shield, Brain, Zap, Lock, GitBranch } from 'lucide-react';
import { motion } from 'framer-motion';

const ArchitectureSection = () => {
  const features = [
    {
      icon: Brain,
      title: 'Neural Threat Detection',
      desc: 'Deep learning models trained on millions of attack patterns',
      tech: 'TensorFlow • PyTorch',
    },
    {
      icon: Network,
      title: 'Distributed Sensors',
      desc: 'Edge nodes collect telemetry across global infrastructure',
      tech: 'Scapy • Zeek • Suricata',
    },
    {
      icon: Database,
      title: 'Time-Series Intelligence',
      desc: 'Petabyte-scale event store for behavioral baselines',
      tech: 'MongoDB • InfluxDB',
    },
    {
      icon: Cpu,
      title: 'Real-Time Inference',
      desc: 'Sub-millisecond threat scoring at the packet level',
      tech: 'GPU Accelerated',
    },
    {
      icon: Shield,
      title: 'Zero-Trust Mesh',
      desc: 'Adaptive policies enforced at every network boundary',
      tech: 'mTLS • SPIFFE',
    },
    {
      icon: Brain,
      title: 'Explainable AI',
      desc: 'Transparent reasoning for every flagged anomaly',
      tech: 'GPT-5.2 • Claude 4.6',
    },
    {
      icon: Zap,
      title: 'Auto-Response',
      desc: 'Self-healing playbooks deploy in milliseconds',
      tech: 'SOAR • Kubernetes',
    },
    {
      icon: Lock,
      title: 'Quantum-Safe',
      desc: 'Post-quantum cryptography for future-proof defense',
      tech: 'Kyber • Dilithium',
    },
  ];

  const stats = [
    { value: '99.97%', label: 'Detection Accuracy' },
    { value: '<8ms', label: 'Inference Latency' },
    { value: '12.4M', label: 'Events/Second' },
    { value: '247', label: 'Threat Models' },
  ];

  return (
    <div className="border-t border-[#1A1A1A] mt-8" data-testid="architecture-section">
      <div className="max-w-[1600px] mx-auto px-6 py-12">
        {/* Section Header */}
        <div className="mb-12">
          <div className="flex items-center gap-2 mb-3">
            <GitBranch className="w-4 h-4 text-cyber-cyan" />
            <span className="text-xs uppercase tracking-[0.2em] text-zinc-500 font-mono">
              SYSTEM ARCHITECTURE
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl tracking-tight font-medium text-white mb-2 font-mono">
            Built for tomorrow's threats
          </h2>
          <p className="text-sm text-zinc-400 max-w-2xl">
            GhostNet AI combines deep learning, distributed sensing, and explainable intelligence 
            to defend against attacks that haven't been invented yet.
          </p>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-0 mb-12 border border-[#1A1A1A]">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="p-6 border-r border-b md:border-b-0 border-[#1A1A1A] last:border-r-0"
            >
              <p className="text-3xl font-mono font-medium text-cyber-cyan mb-1">
                {stat.value}
              </p>
              <p className="text-xs uppercase tracking-[0.2em] text-zinc-500 font-mono">
                {stat.label}
              </p>
            </motion.div>
          ))}
        </div>

        {/* Architecture Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-0 border border-[#1A1A1A]">
          {features.map((feature, i) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="p-6 border-r border-b border-[#1A1A1A] hover:bg-[#0A0A0A] transition-colors group"
                data-testid={`arch-feature-${i}`}
              >
                <Icon className="w-5 h-5 text-cyber-cyan mb-4 group-hover:scale-110 transition-transform" />
                <h3 className="text-sm font-mono font-medium text-white mb-2">
                  {feature.title}
                </h3>
                <p className="text-xs text-zinc-400 leading-relaxed mb-3">
                  {feature.desc}
                </p>
                <p className="text-xs font-mono text-zinc-600 uppercase tracking-wider">
                  {feature.tech}
                </p>
              </motion.div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="mt-12 pt-8 border-t border-[#1A1A1A] flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-mono text-zinc-500 uppercase tracking-[0.2em] mb-1">
              GHOSTNET AI — v2.7.4
            </p>
            <p className="text-xs text-zinc-600">
              Predicting threats before they strike. Globally.
            </p>
          </div>
          <div className="flex items-center gap-6 text-xs font-mono text-zinc-500">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald animate-pulse" />
              <span>SYSTEM OPERATIONAL</span>
            </div>
            <span>UPTIME 99.997%</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ArchitectureSection;
