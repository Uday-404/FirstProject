"""
GhostNet AI Backend API Tests
Covers all /api endpoints: metrics, packets stream, threats, chat, simulation
"""
import os
import json
import uuid
import time
import pytest
import requests

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', 'https://anomaly-forge.preview.emergentagent.com').rstrip('/')
API = f"{BASE_URL}/api"


@pytest.fixture
def session():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


# ---------------- Root & Health ----------------
class TestRoot:
    def test_root(self, session):
        r = session.get(f"{API}/")
        assert r.status_code == 200
        data = r.json()
        assert "message" in data
        assert "GhostNet" in data["message"]


# ---------------- Metrics ----------------
class TestMetrics:
    def test_metrics_structure(self, session):
        r = session.get(f"{API}/metrics")
        assert r.status_code == 200
        d = r.json()
        for key in ["baseline_traffic", "current_traffic", "anomaly_score",
                   "threat_confidence", "attack_probability",
                   "predicted_impact_time", "infected_nodes", "total_nodes"]:
            assert key in d, f"missing {key}"
        assert d["total_nodes"] == 100
        assert d["baseline_traffic"] == 1000
        assert 0.0 <= d["anomaly_score"] <= 1.0
        assert 0.0 <= d["threat_confidence"] <= 1.0


# ---------------- Simulation ----------------
class TestSimulation:
    def test_status_initial(self, session):
        r = session.get(f"{API}/simulation/status")
        assert r.status_code == 200
        d = r.json()
        assert "active" in d and "type" in d and "intensity" in d

    def test_start_stop_ddos(self, session):
        # sim_type is a query/body literal - it's a function param so FastAPI treats as query
        r = session.post(f"{API}/simulation/start", params={"sim_type": "ddos"})
        assert r.status_code == 200, r.text
        d = r.json()
        assert d["status"] == "started"
        assert d["simulation_type"] == "ddos"

        # verify status active
        s = session.get(f"{API}/simulation/status").json()
        assert s["active"] is True
        assert s["type"] == "ddos"
        assert s["intensity"] >= 1.5

        # metrics should reflect active sim
        m = session.get(f"{API}/metrics").json()
        assert m["current_traffic"] > m["baseline_traffic"]

        # stop
        r2 = session.post(f"{API}/simulation/stop")
        assert r2.status_code == 200
        assert r2.json()["status"] == "stopped"

        s2 = session.get(f"{API}/simulation/status").json()
        assert s2["active"] is False
        assert s2["type"] is None

    @pytest.mark.parametrize("sim", ["ransomware", "insider", "phishing"])
    def test_other_simulations(self, session, sim):
        r = session.post(f"{API}/simulation/start", params={"sim_type": sim})
        assert r.status_code == 200
        assert r.json()["simulation_type"] == sim
        session.post(f"{API}/simulation/stop")

    def test_invalid_simulation_type(self, session):
        r = session.post(f"{API}/simulation/start", params={"sim_type": "invalid_xyz"})
        # FastAPI Literal validation -> 422
        assert r.status_code in (400, 422)


# ---------------- Packet Stream ----------------
class TestPacketStream:
    def test_sse_stream(self, session):
        # Use stream to avoid blocking
        with session.get(f"{API}/packets/stream", stream=True, timeout=15) as r:
            assert r.status_code == 200
            assert "text/event-stream" in r.headers.get("content-type", "")
            count = 0
            for line in r.iter_lines(decode_unicode=True):
                if line and line.startswith("data:"):
                    payload = line[len("data:"):].strip()
                    pkt = json.loads(payload)
                    for k in ["id", "source_ip", "dest_ip", "port", "protocol",
                              "packet_type", "size", "threat_score", "timestamp"]:
                        assert k in pkt, f"missing {k} in packet"
                    count += 1
                    if count >= 3:
                        break
            assert count >= 3


# ---------------- Threats ----------------
class TestThreats:
    def test_analyze_threat(self, session):
        payload = {
            "source_ip": "10.0.0.5",
            "dest_ip": "192.168.1.10",
            "threat_score": 0.95,
            "protocol": "TCP"
        }
        r = session.post(f"{API}/threats/analyze", json=payload, timeout=60)
        assert r.status_code == 200, r.text
        d = r.json()
        assert d["severity"] == "critical"
        assert d["confidence"] >= 0.9
        assert "explanation" in d and len(d["explanation"]) > 0
        assert "10.0.0.5" in d["affected_nodes"]
        assert "_id" not in d  # mongo objectId must be excluded

    def test_analyze_low(self, session):
        payload = {"source_ip": "10.0.0.1", "dest_ip": "10.0.0.2", "threat_score": 0.2}
        r = session.post(f"{API}/threats/analyze", json=payload, timeout=60)
        assert r.status_code == 200
        assert r.json()["severity"] == "low"


# ---------------- Chat ----------------
class TestChat:
    def test_chat_gpt(self, session):
        sid = f"TEST_{uuid.uuid4()}"
        body = {"session_id": sid, "message": "Briefly: what is a SYN flood?", "model": "gpt-5.2"}
        r = session.post(f"{API}/chat", json=body, timeout=90)
        assert r.status_code == 200, r.text
        d = r.json()
        assert d["role"] == "assistant"
        assert d["model"] == "gpt-5.2"
        assert d["session_id"] == sid
        assert len(d["content"]) > 0
        assert "_id" not in d

    def test_chat_claude(self, session):
        sid = f"TEST_{uuid.uuid4()}"
        body = {"session_id": sid, "message": "One sentence about port scanning.", "model": "claude-sonnet-4-6"}
        r = session.post(f"{API}/chat", json=body, timeout=90)
        assert r.status_code == 200, r.text
        d = r.json()
        assert d["model"] == "claude-sonnet-4-6"
        assert len(d["content"]) > 0

    def test_chat_history(self, session):
        sid = f"TEST_{uuid.uuid4()}"
        # Send a chat first
        session.post(f"{API}/chat", json={"session_id": sid, "message": "hi", "model": "gpt-5.2"}, timeout=90)
        time.sleep(0.5)
        r = session.get(f"{API}/chat/history/{sid}")
        assert r.status_code == 200
        msgs = r.json()
        assert isinstance(msgs, list)
        assert len(msgs) >= 2  # user + assistant
        roles = [m["role"] for m in msgs]
        assert "user" in roles and "assistant" in roles
        for m in msgs:
            assert "_id" not in m

    def test_chat_invalid_model(self, session):
        sid = f"TEST_{uuid.uuid4()}"
        r = session.post(f"{API}/chat", json={"session_id": sid, "message": "x", "model": "nope"})
        assert r.status_code in (400, 422)
