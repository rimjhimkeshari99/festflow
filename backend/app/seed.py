from sqlalchemy.orm import Session

from .models import BudgetConfig, ChangeLogEntry, Event, ScheduleEntry, Venue, Volunteer

INITIAL_BUDGET = 15000

INITIAL_VENUES = [
    {
        "id": "v1",
        "name": "Main Auditorium",
        "capacity": 500,
        "facilities": ["Stage", "4K Projector", "Sound System", "AC"],
        "available": True,
        "available_slots": ["D1-M1", "D1-M2", "D1-A1", "D1-E1", "D2-M1", "D2-M2", "D2-A1", "D2-E1"],
    },
    {
        "id": "v2",
        "name": "Innovation Lab 101",
        "capacity": 120,
        "facilities": ["High-Speed WiFi", "Power Strips", "Whiteboards"],
        "available": True,
        "available_slots": ["D1-M1", "D1-M2", "D1-A1", "D2-M1", "D2-M2", "D2-A1"],
    },
    {
        "id": "v3",
        "name": "Open Air Amphitheatre",
        "capacity": 800,
        "facilities": ["Stage Lighting", "Concert Audio", "Outdoor Seating"],
        "available": True,
        "available_slots": ["D1-A1", "D1-E1", "D2-A1", "D2-E1"],
    },
    {
        "id": "v4",
        "name": "Seminar Hall B",
        "capacity": 180,
        "facilities": ["Projector", "Podium", "AC"],
        "available": True,
        "available_slots": ["D1-M1", "D1-M2", "D1-A1", "D2-M1", "D2-M2", "D2-A1"],
    },
]

INITIAL_VOLUNTEERS = [
    {
        "id": "vol1",
        "name": "Aarav Sharma",
        "skills": ["Audio/Visual", "Stage Management"],
        "max_assignments": 3,
        "available_slots": ["D1-M1", "D1-M2", "D1-A1", "D1-E1", "D2-M1", "D2-E1"],
    },
    {
        "id": "vol2",
        "name": "Priya Nair",
        "skills": ["Registration", "Hospitality", "Coordination"],
        "max_assignments": 3,
        "available_slots": ["D1-M1", "D1-M2", "D2-M1", "D2-M2", "D2-A1"],
    },
    {
        "id": "vol3",
        "name": "Rohan Verma",
        "skills": ["Tech Support", "Networking", "Audio/Visual"],
        "max_assignments": 2,
        "available_slots": ["D1-M2", "D1-A1", "D2-M1", "D2-M2"],
    },
    {
        "id": "vol4",
        "name": "Sneha Patel",
        "skills": ["Photography", "Social Media", "Hospitality"],
        "max_assignments": 3,
        "available_slots": ["D1-M1", "D1-E1", "D2-A1", "D2-E1"],
    },
    {
        "id": "vol5",
        "name": "Kabir Mehta",
        "skills": ["Security", "Crowd Control", "Stage Management"],
        "max_assignments": 3,
        "available_slots": ["D1-A1", "D1-E1", "D2-A1", "D2-E1"],
    },
    {
        "id": "vol6",
        "name": "Ananya Gupta",
        "skills": ["Judging Coordination", "Registration", "Tech Support"],
        "max_assignments": 2,
        "available_slots": ["D1-M1", "D1-M2", "D2-M2", "D2-A1"],
    },
]

INITIAL_EVENTS = [
    {
        "id": "e1",
        "name": "Opening Keynote: Future of AI",
        "category": "Keynote",
        "attendees": 420,
        "duration_hours": 2,
        "priority": "High",
        "budget_cost": 2500,
        "volunteers_required": 2,
        "status": "completed",
        "speaker": "Dr. Vikram Rao",
        "assigned_slot": "D1-M1",
        "assigned_venue_id": "v1",
        "assigned_volunteer_ids": ["vol1", "vol2"],
    },
    {
        "id": "e2",
        "name": "24-Hour BuildSprint Kickoff",
        "category": "Hackathon",
        "attendees": 110,
        "duration_hours": 2,
        "priority": "High",
        "budget_cost": 3200,
        "volunteers_required": 2,
        "status": "scheduled",
        "speaker": "Tech Club Leads",
        "assigned_slot": "D1-M2",
        "assigned_venue_id": "v2",
        "assigned_volunteer_ids": ["vol3", "vol6"],
    },
    {
        "id": "e3",
        "name": "Robotics & Drone Expo",
        "category": "Workshop",
        "attendees": 150,
        "duration_hours": 2,
        "priority": "Medium",
        "budget_cost": 1800,
        "volunteers_required": 1,
        "status": "scheduled",
        "speaker": "Prof. Meera Iyer",
        "assigned_slot": "D1-A1",
        "assigned_venue_id": "v4",
        "assigned_volunteer_ids": ["vol3"],
    },
    {
        "id": "e4",
        "name": "Battle of the Bands",
        "category": "Cultural",
        "attendees": 700,
        "duration_hours": 2,
        "priority": "High",
        "budget_cost": 3500,
        "volunteers_required": 2,
        "status": "scheduled",
        "speaker": "Cultural Committee",
        "assigned_slot": "D1-E1",
        "assigned_venue_id": "v3",
        "assigned_volunteer_ids": ["vol1", "vol5"],
    },
    {
        "id": "e5",
        "name": "Startup Pitch Arena",
        "category": "Competition",
        "attendees": 160,
        "duration_hours": 2,
        "priority": "Medium",
        "budget_cost": 1200,
        "volunteers_required": 1,
        "status": "scheduled",
        "speaker": "Alumni VC Panel",
        "assigned_slot": "D2-M1",
        "assigned_venue_id": "v4",
        "assigned_volunteer_ids": ["vol2"],
    },
    {
        "id": "e6",
        "name": "UI/UX Design Jam",
        "category": "Workshop",
        "attendees": 95,
        "duration_hours": 2,
        "priority": "Low",
        "budget_cost": 750,
        "volunteers_required": 1,
        "status": "scheduled",
        "speaker": "Design Guild",
        "assigned_slot": "D2-M2",
        "assigned_venue_id": "v2",
        "assigned_volunteer_ids": ["vol6"],
    },
    {
        "id": "e7",
        "name": "Closing Awards & Valedictory",
        "category": "Ceremony",
        "attendees": 450,
        "duration_hours": 2,
        "priority": "High",
        "budget_cost": 1400,
        "volunteers_required": 2,
        "status": "scheduled",
        "speaker": "Dean of Student Affairs",
        "assigned_slot": "D2-E1",
        "assigned_venue_id": "v1",
        "assigned_volunteer_ids": ["vol4", "vol5"],
    },
]

INITIAL_CHANGELOG = [
    {
        "id": "cl-1",
        "timestamp": "Day 1 · 08:30 AM",
        "type": "baseline",
        "title": "Baseline Festival Schedule Loaded",
        "description": "Loaded 7 sample events, 4 venues, and 6 volunteers from SQLite database.",
        "impact": "All 7 events assigned within $15,000 budget.",
    }
]


def reset_demo_data(db: Session) -> None:
    """Clear all tables and restore the original AetherFest 2026 demo dataset."""
    db.query(ScheduleEntry).delete()
    db.query(Event).delete()
    db.query(Venue).delete()
    db.query(Volunteer).delete()
    db.query(BudgetConfig).delete()
    db.query(ChangeLogEntry).delete()
    db.flush()

    for v in INITIAL_VENUES:
        db.add(Venue(**v))

    for vol in INITIAL_VOLUNTEERS:
        db.add(Volunteer(**vol))

    for ev in INITIAL_EVENTS:
        ev_copy = dict(ev)
        slot_id = ev_copy.pop("assigned_slot")
        venue_id = ev_copy.pop("assigned_venue_id")
        volunteer_ids = ev_copy.pop("assigned_volunteer_ids")
        db.add(Event(**ev_copy))
        db.add(
            ScheduleEntry(
                id=f"sch-{ev['id']}",
                event_id=ev["id"],
                slot_id=slot_id,
                venue_id=venue_id,
                volunteer_ids=volunteer_ids,
            )
        )

    db.add(BudgetConfig(id=1, total_budget=INITIAL_BUDGET))

    for cl in INITIAL_CHANGELOG:
        db.add(ChangeLogEntry(**cl))

    db.commit()


def ensure_seeded(db: Session) -> None:
    """Seed the database on first startup if no budget config or venues exist."""
    has_budget = db.query(BudgetConfig).first() is not None
    if not has_budget:
        reset_demo_data(db)
