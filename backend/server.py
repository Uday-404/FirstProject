from fastapi import FastAPI, APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional, Literal
import uuid
from datetime import datetime, timezone
import asyncio
import json
import random
from emergentintegrations.llm.chat import LlmChat, UserMessage


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# LLM setup
EMERGENT_LLM_KEY = os.environ['EMERGENT_LLM_KEY']

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")


# Define Models
class NetworkPacket(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    source_ip: str
    dest_ip: str
    port: int
    protocol: str
    packet_type: str
    size: int
    threat_score: float
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class ThreatEvent(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    threat_type: str
    confidence: float
    affected_nodes: List[str]
    explanation: str
    severity: Literal["low", "medium", "high", "critical"]
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class ChatMessage(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    session_id: str
    role: Literal["user", "assistant"]
    content: str
    model: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class ChatRequest(BaseModel):
    session_id: str
    message: str
    model: Literal["gpt-5.2", "claude-sonnet-4-6"] = "gpt-5.2"


class AttackSimulation(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    sim_type: Literal["ddos", "ransomware", "insider", "phishing"]
    status: Literal["running", "stopped", "completed"]
    start_time: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    end_time: Optional[datetime] = None
    metrics: dict = Field(default_factory=dict)


class BehavioralMetrics(BaseModel):
    baseline_traffic: int
    current_traffic: int
    anomaly_score: float
    threat_confidence: float
    attack_probability: float
    predicted_impact_time: int  # minutes
    infected_nodes: int
    total_nodes: int


# Global simulation state
simulation_state = {
    "active": False,
    "type": None,
    "intensity": 1.0
}


# Packet simulation data
THREAT_TYPES = ["normal", "ddos", "brute_force", "ransomware", "phishing", "lateral_movement"]
PROTOCOLS = ["TCP", "UDP", "ICMP", "HTTP", "HTTPS", "DNS", "SSH", "FTP"]
PACKET_TYPES = ["SYN", "ACK", "DATA", "FIN", "RST", "GET", "POST", "QUERY"]


def generate_ip():
    """Generate random IP address"""
    return f"{random.randint(10, 192)}.{random.randint(0, 255)}.{random.randint(0, 255)}.{random.randint(1, 254)}"


def generate_packet():
    """Generate a simulated network packet"""
    threat_score = random.random()
    
    # Increase threat score during active simulation
    if simulation_state["active"]:
        threat_score = min(1.0, threat_score * simulation_state["intensity"])
    
    is_suspicious = threat_score > 0.7
    
    packet = {
        "id": str(uuid.uuid4()),
        "source_ip": generate_ip(),
        "dest_ip": generate_ip(),
        "port": random.choice([22, 80, 443, 3306, 5432, 8080, 27017]),
        "protocol": random.choice(PROTOCOLS),
        "packet_type": random.choice(PACKET_TYPES),
        "size": random.randint(64, 1500),
        "threat_score": round(threat_score, 2),
        "timestamp": datetime.now(timezone.utc).isoformat()
    }
    
    return packet


async def packet_stream_generator():
    """Generate continuous stream of packets"""
    while True:
        packet = generate_packet()
        yield f"data: {json.dumps(packet)}\n\n"
        
        # Adjust frequency based on simulation
        delay = 0.5 if not simulation_state["active"] else 0.1
        await asyncio.sleep(delay)


# API Routes
@api_router.get("/")
async def root():
    return {"message": "GhostNet AI - Cyber Defense System Online"}


@api_router.get("/packets/stream")
async def stream_packets():
    """SSE endpoint for real-time packet monitoring"""
    return StreamingResponse(
        packet_stream_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
        }
    )


@api_router.post("/threats/analyze", response_model=ThreatEvent)
async def analyze_threat(packet_data: dict):
    """AI-powered threat analysis"""
    
    # Simulate threat detection logic
    threat_score = packet_data.get("threat_score", 0.5)
    
    if threat_score > 0.9:
        threat_type = random.choice(["ransomware", "advanced_persistent_threat"])
        severity = "critical"
        confidence = 0.95
    elif threat_score > 0.7:
        threat_type = random.choice(["ddos", "brute_force", "lateral_movement"])
        severity = "high"
        confidence = 0.85
    elif threat_score > 0.5:
        threat_type = random.choice(["phishing", "port_scan"])
        severity = "medium"
        confidence = 0.70
    else:
        threat_type = "anomaly"
        severity = "low"
        confidence = 0.50
    
    # Generate AI explanation using GPT-5.2
    try:
        chat = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=f"threat-analysis-{uuid.uuid4()}",
            system_message="You are an elite cybersecurity AI analyst. Explain network threats in 1-2 sentences, technical and precise."
        ).with_model("openai", "gpt-5.2")
        
        prompt = f"Explain why this traffic is suspicious: Source {packet_data.get('source_ip')}, threat type: {threat_type}, score: {threat_score}"
        user_message = UserMessage(text=prompt)
        
        explanation = await chat.send_message(user_message)
    except Exception as e:
        logger.error(f"AI explanation error: {e}")
        explanation = f"Detected {threat_type} pattern with {confidence*100:.0f}% confidence. Immediate investigation recommended."
    
    threat_event = ThreatEvent(
        threat_type=threat_type,
        confidence=confidence,
        affected_nodes=[packet_data.get('source_ip'), packet_data.get('dest_ip')],
        explanation=explanation,
        severity=severity
    )
    
    # Store in database
    doc = threat_event.model_dump()
    doc['timestamp'] = doc['timestamp'].isoformat()
    await db.threat_events.insert_one(doc)
    
    return threat_event


@api_router.post("/chat", response_model=ChatMessage)
async def chat_with_ai(request: ChatRequest):
    """AI Security Copilot chat endpoint"""
    
    # Get chat history for context
    history = await db.chat_messages.find(
        {"session_id": request.session_id},
        {"_id": 0}
    ).sort("timestamp", 1).to_list(50)
    
    # Store user message
    user_msg = ChatMessage(
        session_id=request.session_id,
        role="user",
        content=request.message,
        model=request.model
    )
    user_doc = user_msg.model_dump()
    user_doc['timestamp'] = user_doc['timestamp'].isoformat()
    await db.chat_messages.insert_one(user_doc)
    
    # Get AI response
    try:
        if request.model == "gpt-5.2":
            chat = LlmChat(
                api_key=EMERGENT_LLM_KEY,
                session_id=request.session_id,
                system_message="You are GhostNet AI, an elite cybersecurity AI copilot. Provide expert analysis on network threats, anomalies, and security recommendations. Be precise, technical, and actionable."
            ).with_model("openai", "gpt-5.2")
        else:  # claude-sonnet-4-6
            chat = LlmChat(
                api_key=EMERGENT_LLM_KEY,
                session_id=request.session_id,
                system_message="You are GhostNet AI, an elite cybersecurity AI copilot. Provide expert analysis on network threats, anomalies, and security recommendations. Be precise, technical, and actionable."
            ).with_model("anthropic", "claude-sonnet-4-6")
        
        user_message = UserMessage(text=request.message)
        ai_response = await chat.send_message(user_message)
        
    except Exception as e:
        logger.error(f"AI chat error: {e}")
        ai_response = "I'm analyzing the security data. Please try again in a moment."
    
    # Store assistant message
    assistant_msg = ChatMessage(
        session_id=request.session_id,
        role="assistant",
        content=ai_response,
        model=request.model
    )
    assistant_doc = assistant_msg.model_dump()
    assistant_doc['timestamp'] = assistant_doc['timestamp'].isoformat()
    await db.chat_messages.insert_one(assistant_doc)
    
    return assistant_msg


@api_router.get("/chat/history/{session_id}", response_model=List[ChatMessage])
async def get_chat_history(session_id: str):
    """Get chat history for a session"""
    messages = await db.chat_messages.find(
        {"session_id": session_id},
        {"_id": 0}
    ).sort("timestamp", 1).to_list(100)
    
    # Convert ISO string timestamps back to datetime
    for msg in messages:
        if isinstance(msg['timestamp'], str):
            msg['timestamp'] = datetime.fromisoformat(msg['timestamp'])
    
    return messages


@api_router.post("/simulation/start")
async def start_simulation(sim_type: Literal["ddos", "ransomware", "insider", "phishing"]):
    """Start attack simulation"""
    simulation_state["active"] = True
    simulation_state["type"] = sim_type
    simulation_state["intensity"] = random.uniform(1.5, 3.0)
    
    sim = AttackSimulation(
        sim_type=sim_type,
        status="running",
        metrics={
            "packets_generated": 0,
            "threats_detected": 0,
            "intensity": simulation_state["intensity"]
        }
    )
    
    doc = sim.model_dump()
    doc['start_time'] = doc['start_time'].isoformat()
    await db.simulations.insert_one(doc)
    
    return {"status": "started", "simulation_type": sim_type}


@api_router.post("/simulation/stop")
async def stop_simulation():
    """Stop attack simulation"""
    simulation_state["active"] = False
    simulation_state["type"] = None
    simulation_state["intensity"] = 1.0
    
    return {"status": "stopped"}


@api_router.get("/simulation/status")
async def get_simulation_status():
    """Get current simulation status"""
    return {
        "active": simulation_state["active"],
        "type": simulation_state["type"],
        "intensity": simulation_state["intensity"]
    }


@api_router.get("/metrics", response_model=BehavioralMetrics)
async def get_metrics():
    """Get behavioral intelligence metrics"""
    baseline = 1000
    current = baseline
    
    if simulation_state["active"]:
        current = int(baseline * simulation_state["intensity"] * random.uniform(2, 4))
    
    anomaly_score = min(1.0, (current - baseline) / baseline)
    threat_confidence = anomaly_score * 0.8 if simulation_state["active"] else random.uniform(0.1, 0.3)
    attack_probability = threat_confidence * random.uniform(0.7, 1.0)
    
    return BehavioralMetrics(
        baseline_traffic=baseline,
        current_traffic=current,
        anomaly_score=round(anomaly_score, 2),
        threat_confidence=round(threat_confidence, 2),
        attack_probability=round(attack_probability, 2),
        predicted_impact_time=random.randint(5, 45) if simulation_state["active"] else random.randint(60, 300),
        infected_nodes=random.randint(5, 25) if simulation_state["active"] else 0,
        total_nodes=100
    )


# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
