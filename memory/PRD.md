# GhostNet AI - Cybersecurity Defense Platform

## Original Problem Statement
Build a futuristic AI cybersecurity platform called "GhostNet AI" - an intelligent system that predicts cyber attacks BEFORE they happen using behavioral intelligence, AI anomaly detection, explainable AI, and live packet monitoring. Look should be like a next-gen cyber defense system with dark UI, neon cyberpunk aesthetics, glowing network graphs, real-time animations.

## User Choices
- AI Models: OpenAI GPT-5.2 + Claude Sonnet 4.6
- Network Data: Simulated/mock data
- Authentication: None
- Visualization: Three.js + D3.js + Canvas
- Theme: Dark futuristic (not too flashy)

## Architecture
- **Backend**: FastAPI + MongoDB + emergentintegrations library
- **Frontend**: React 19 + Tailwind CSS + Framer Motion + D3.js + Canvas
- **AI**: Emergent LLM Key powering both GPT-5.2 and Claude Sonnet 4.6 chat

## Implemented Features (2026-05-31)

### Backend APIs
- `GET /api/metrics` - Behavioral intelligence metrics (traffic, anomaly score, attack probability)
- `GET /api/packets/stream` - SSE stream of simulated network packets
- `POST /api/threats/analyze` - AI-powered threat analysis with GPT-5.2 explanations
- `POST /api/chat` - AI Security Copilot chat (GPT-5.2 / Claude Sonnet 4.6)
- `GET /api/chat/history/{session_id}` - Chat history from MongoDB
- `POST /api/simulation/start` - Start attack simulation (ddos/ransomware/insider/phishing)
- `POST /api/simulation/stop` - Stop simulation
- `GET /api/simulation/status` - Current simulation state

### Frontend Components
- **Header** - Sticky top with system status, threat level, packet rate, UTC time
- **Hero Section** - Animated grid background, GhostNet.AI branding, Risk/Throughput/Nodes stats
- **PacketMonitor** - Live SSE-driven packet feed with red highlighting for threats
- **ThreatHeatmap** - Canvas-based world map with continent outlines, attack origins (12 cities), animated curved attack lines from origins to protected target, radar sweep, radar rings, country labels
- **NetworkGraph** - D3.js force-directed network with normal/compromised nodes
- **AnomalyDetector** - Circular progress threat confidence meter
- **ExplainableAI** - AI-generated threat explanations panel
- **PredictiveEngine** - Attack probability, time-to-impact, exposed nodes
- **BehavioralIntelligence** - Canvas chart showing baseline vs current traffic
- **SystemMonitor** - Segmented bars for CPU/Memory/Network/Disk (NEW)
- **IncidentFeed** - Real-time security incident events with timestamps (NEW)
- **SimulationControls** - 4 attack simulation types
- **AICopilot** - Floating chat with model switcher (GPT-5.2/Claude)
- **ArchitectureSection** - 4 stats + 8 feature cards showcasing tech stack

### Visual Polish
- JetBrains Mono + IBM Plex Sans typography
- Tactical Obsidian color palette (#050505, #00E5FF, #FF3B30, #10B981)
- Sharp 1px borders, no soft shadows
- Animated grid backgrounds
- Radar sweep animation on threat map
- Curved bezier attack trajectories
- Glow effects on attack origins
- Smooth Framer Motion entrance animations

## Prioritized Backlog (Future Enhancements)
### P1
- Real-time WebSocket for instant threat propagation
- Mitigation strategy generator (AI-powered playbooks)
- Historical attack replay & timeline scrubber
- Export PDF threat reports

### P2  
- Multi-tenant SOC dashboard
- SIEM integrations (Splunk, Elastic, Sentinel)
- Real packet capture via Scapy
- Threat intelligence feed integration (MISP, OTX)

## Test Credentials
N/A - No authentication required
