import { useState, useEffect, useRef } from 'react';
import { Terminal, Wifi } from 'lucide-react';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const PacketMonitor = ({ onThreatDetected }) => {
  const [packets, setPackets] = useState([]);
  const scrollRef = useRef(null);

  useEffect(() => {
    const eventSource = new EventSource(`${API}/packets/stream`);

    eventSource.onmessage = (event) => {
      const packet = JSON.parse(event.data);
      setPackets(prev => [packet, ...prev].slice(0, 100));
      
      if (packet.threat_score > 0.7 && onThreatDetected) {
        analyzeThreat(packet);
      }
    };

    eventSource.onerror = () => {
      // SSE will automatically retry; log silently in dev
      if (process.env.NODE_ENV === 'development') {
        // eslint-disable-next-line no-console
        console.warn('SSE connection retry');
      }
    };

    return () => eventSource.close();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- EventSource setup runs once; onThreatDetected handled via ref-like closure
  }, []);

  const analyzeThreat = async (packet) => {
    try {
      const response = await axios.post(`${API}/threats/analyze`, packet);
      onThreatDetected(response.data);
    } catch (error) {
      if (process.env.NODE_ENV === 'development') {
        // eslint-disable-next-line no-console
        console.error('Threat analysis failed:', error);
      }
    }
  };

  return (
    <div className="h-[calc(100vh-200px)] bg-[#0A0A0A] border border-[#1A1A1A] rounded-sm" data-testid="packet-monitor">
      <div className="h-12 border-b border-[#1A1A1A] px-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-cyber-cyan" />
          <span className="text-xs uppercase tracking-[0.2em] text-zinc-500 font-mono">LIVE PACKETS</span>
        </div>
        <Wifi className="w-4 h-4 text-emerald animate-pulse" />
      </div>
      
      <div className="h-[calc(100%-48px)] overflow-y-auto" ref={scrollRef}>
        <div className="p-2 space-y-1">
          {packets.map((packet) => (
            <div
              key={packet.id}
              className={`p-2 text-xs font-mono border-l-2 ${
                packet.threat_score > 0.7
                  ? 'border-alert-red bg-red-500/5'
                  : packet.threat_score > 0.5
                  ? 'border-warning-amber bg-amber-500/5'
                  : 'border-[#1A1A1A] hover:bg-[#141414]'
              } transition-colors`}
              data-testid="packet-item"
            >
              <div className="flex items-center justify-between mb-1">
                <span className={packet.threat_score > 0.7 ? 'text-alert-red' : 'text-zinc-400'}>
                  {packet.source_ip}
                </span>
                <span className="text-zinc-600">→</span>
                <span className={packet.threat_score > 0.7 ? 'text-alert-red' : 'text-zinc-400'}>
                  {packet.dest_ip}
                </span>
              </div>
              <div className="flex items-center justify-between text-zinc-600">
                <span>{packet.protocol}:{packet.port}</span>
                <span>{packet.packet_type}</span>
                <span className={packet.threat_score > 0.7 ? 'text-alert-red font-medium' : ''}>
                  {(packet.threat_score * 100).toFixed(0)}%
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PacketMonitor;
