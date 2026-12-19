import os
import pytest
from fastapi.testclient import TestClient

from app.database import Base, engine
from app.main import app


@pytest.fixture(autouse=True)
def reset_db():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    with TestClient(app) as client:
        client.post("/api/reset")
    yield


def test_health_and_initial_state():
    with TestClient(app) as client:
        health = client.get("/api/health")
        assert health.status_code == 200
        assert health.json()["status"] == "ok"

        state = client.get("/api/state")
        assert state.status_code == 200
        data = state.json()
        assert len(data["events"]) == 7
        assert len(data["venues"]) == 4
        assert len(data["volunteers"]) == 6
        assert data["totalBudget"] == 15000
        assert len(data["changelog"]) == 1


def test_events_crud_and_validation():
    with TestClient(app) as client:
        # Validation error: blank name & negative attendees
        bad = client.post(
            "/api/events",
            json={
                "name": "   ",
                "category": "Workshop",
                "attendees": 0,
                "durationHours": 2,
                "priority": "Medium",
                "budgetCost": 500,
                "volunteersRequired": 1,
            },
        )
        assert bad.status_code == 422

        # Create
        created = client.post(
            "/api/events",
            json={
                "name": "Cloud Native Lab",
                "category": "Workshop",
                "attendees": 80,
                "durationHours": 2,
                "priority": "High",
                "budgetCost": 600,
                "volunteersRequired": 1,
                "speaker": "Dr. Sen",
                "status": "scheduled",
            },
        )
        assert created.status_code == 201
        ev = created.json()
        assert ev["name"] == "Cloud Native Lab"

        # Update
        updated = client.put(
            f"/api/events/{ev['id']}",
            json={
                "name": "Cloud Native Lab v2",
                "category": "Workshop",
                "attendees": 90,
                "durationHours": 2,
                "priority": "High",
                "budgetCost": 650,
                "volunteersRequired": 1,
                "speaker": "Dr. Sen",
                "status": "scheduled",
            },
        )
        assert updated.status_code == 200
        assert updated.json()["name"] == "Cloud Native Lab v2"

        # Toggle complete
        toggled = client.patch(f"/api/events/{ev['id']}/toggle-complete")
        assert toggled.status_code == 200
        assert toggled.json()["status"] == "completed"

        # Delete
        deleted = client.delete(f"/api/events/{ev['id']}")
        assert deleted.status_code == 204
        assert client.delete(f"/api/events/{ev['id']}").status_code == 404


def test_venues_crud_and_cascade_cleanup():
    with TestClient(app) as client:
        # Delete v2 (Innovation Lab 101, assigned to e2 and e6)
        res = client.delete("/api/venues/v2")
        assert res.status_code == 204

        events = client.get("/api/events").json()
        e2 = next(e for e in events if e["id"] == "e2")
        assert e2["assignedVenueId"] is None

        # Create & update venue
        created = client.post(
            "/api/venues",
            json={
                "name": "Lecture Hall C",
                "capacity": 200,
                "facilities": ["Projector", "AC"],
                "available": True,
                "availableSlots": ["D1-M1", "D1-M2"],
            },
        )
        assert created.status_code == 201
        v_id = created.json()["id"]

        updated = client.put(
            f"/api/venues/{v_id}",
            json={
                "name": "Lecture Hall C+",
                "capacity": 220,
                "facilities": ["Projector"],
                "available": False,
                "availableSlots": ["D1-M1"],
            },
        )
        assert updated.status_code == 200
        assert updated.json()["available"] is False


def test_volunteers_crud_and_cleanup():
    with TestClient(app) as client:
        # Delete vol1 (assigned to e1 and e4)
        res = client.delete("/api/volunteers/vol1")
        assert res.status_code == 204

        events = client.get("/api/events").json()
        e4 = next(e for e in events if e["id"] == "e4")
        assert "vol1" not in e4["assignedVolunteerIds"]

        created = client.post(
            "/api/volunteers",
            json={
                "name": "Neha Kapoor",
                "skills": ["Coordination"],
                "maxAssignments": 3,
                "availableSlots": ["D1-M1"],
            },
        )
        assert created.status_code == 201
        vol_id = created.json()["id"]

        updated = client.put(
            f"/api/volunteers/{vol_id}",
            json={
                "name": "Neha Kapoor",
                "skills": ["Coordination", "AV"],
                "maxAssignments": 4,
                "availableSlots": ["D1-M1", "D2-M1"],
            },
        )
        assert updated.status_code == 200
        assert updated.json()["maxAssignments"] == 4


def test_disruptions_reset_and_persistence():
    with TestClient(app) as client:
        # Speaker cancel
        s1 = client.post("/api/disruptions/speaker-cancel", json={"eventId": "e2"})
        assert s1.status_code == 200
        e2 = next(e for e in s1.json()["events"] if e["id"] == "e2")
        assert e2["status"] == "disrupted"

        # Budget cut
        s2 = client.post("/api/disruptions/budget-cut", json={"amount": 2500})
        assert s2.status_code == 200
        assert s2.json()["totalBudget"] == 12500

    # New TestClient simulates backend restart reading from SQLite
    with TestClient(app) as client_after_restart:
        state = client_after_restart.get("/api/state").json()
        assert state["totalBudget"] == 12500
        assert any(e["id"] == "e2" and e["status"] == "disrupted" for e in state["events"])

        # Reset Demo restores original dataset
        reset_res = client_after_restart.post("/api/reset")
        assert reset_res.status_code == 200
        restored = reset_res.json()
        assert restored["totalBudget"] == 15000
        assert len(restored["events"]) == 7
        assert all(e["status"] != "disrupted" for e in restored["events"])
