from contextlib import asynccontextmanager
from datetime import datetime
from typing import List
from uuid import uuid4

from fastapi import Depends, FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session, joinedload

from .database import Base, SessionLocal, engine, get_db
from .models import BudgetConfig, ChangeLogEntry, Event, ScheduleEntry, Venue, Volunteer
from .schemas import (
    BudgetCutRequest,
    BudgetUpdate,
    ChangeLogOut,
    EventCreate,
    EventOut,
    EventUpdate,
    FestivalStateOut,
    SpeakerCancelRequest,
    VenueClosureRequest,
    VenueCreate,
    VenueOut,
    VenueUpdate,
    VolunteerCreate,
    VolunteerOut,
    VolunteerUpdate,
)
from .seed import ensure_seeded, reset_demo_data


@asynccontextmanager
async def lifespan(_app: FastAPI):
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        ensure_seeded(db)
    finally:
        db.close()
    yield


app = FastAPI(
    title="FestFlow API",
    version="0.2.0",
    description="Backend API for FestFlow – Dynamic College Festival Planner",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def serialize_event(ev: Event) -> EventOut:
    sch = ev.schedule
    return EventOut(
        id=ev.id,
        name=ev.name,
        category=ev.category,
        attendees=ev.attendees,
        durationHours=ev.duration_hours,
        priority=ev.priority,
        budgetCost=ev.budget_cost,
        volunteersRequired=ev.volunteers_required,
        speaker=ev.speaker,
        status=ev.status,
        assignedSlot=sch.slot_id if sch else None,
        assignedVenueId=sch.venue_id if sch else None,
        assignedVolunteerIds=list(sch.volunteer_ids) if sch and sch.volunteer_ids else [],
    )


def serialize_venue(v: Venue) -> VenueOut:
    return VenueOut(
        id=v.id,
        name=v.name,
        capacity=v.capacity,
        facilities=list(v.facilities or []),
        available=v.available,
        availableSlots=list(v.available_slots or []),
    )


def serialize_volunteer(vol: Volunteer) -> VolunteerOut:
    return VolunteerOut(
        id=vol.id,
        name=vol.name,
        skills=list(vol.skills or []),
        maxAssignments=vol.max_assignments,
        availableSlots=list(vol.available_slots or []),
    )


def serialize_changelog(cl: ChangeLogEntry) -> ChangeLogOut:
    return ChangeLogOut(
        id=cl.id,
        timestamp=cl.timestamp,
        type=cl.type,
        title=cl.title,
        description=cl.description,
        impact=cl.impact,
    )


def append_changelog(db: Session, log_type: str, title: str, description: str, impact: str) -> ChangeLogEntry:
    entry = ChangeLogEntry(
        id=f"cl-{uuid4().hex[:8]}",
        timestamp=datetime.now().strftime("%I:%M %p"),
        type=log_type,
        title=title,
        description=description,
        impact=impact,
    )
    db.add(entry)
    return entry


@app.get("/api/health")
def health_check():
    return {"status": "ok", "phase": 2}


@app.get("/api/state", response_model=FestivalStateOut)
def get_festival_state(db: Session = Depends(get_db)):
    events = db.query(Event).options(joinedload(Event.schedule)).all()
    venues = db.query(Venue).all()
    volunteers = db.query(Volunteer).all()
    budget = db.query(BudgetConfig).first()
    changelog = (
        db.query(ChangeLogEntry)
        .order_by(ChangeLogEntry.created_at.desc())
        .all()
    )
    return FestivalStateOut(
        events=[serialize_event(e) for e in events],
        venues=[serialize_venue(v) for v in venues],
        volunteers=[serialize_volunteer(vol) for vol in volunteers],
        totalBudget=budget.total_budget if budget else 15000,
        changelog=[serialize_changelog(cl) for cl in changelog],
    )


@app.post("/api/reset", response_model=FestivalStateOut)
def reset_demo(db: Session = Depends(get_db)):
    reset_demo_data(db)
    return get_festival_state(db)


# --- Events CRUD ---
@app.get("/api/events", response_model=List[EventOut])
def list_events(db: Session = Depends(get_db)):
    events = db.query(Event).options(joinedload(Event.schedule)).all()
    return [serialize_event(e) for e in events]


@app.post("/api/events", response_model=EventOut, status_code=status.HTTP_201_CREATED)
def create_event(payload: EventCreate, db: Session = Depends(get_db)):
    event_id = f"e-{uuid4().hex[:8]}"
    ev = Event(
        id=event_id,
        name=payload.name,
        category=payload.category,
        attendees=payload.attendees,
        duration_hours=payload.durationHours,
        priority=payload.priority,
        budget_cost=payload.budgetCost,
        volunteers_required=payload.volunteersRequired,
        speaker=payload.speaker,
        status=payload.status,
    )
    db.add(ev)
    db.add(
        ScheduleEntry(
            id=f"sch-{event_id}",
            event_id=event_id,
            slot_id=None,
            venue_id=None,
            volunteer_ids=[],
        )
    )
    append_changelog(
        db,
        "event",
        f"Added Event: {payload.name}",
        f"{payload.attendees} attendees, ${payload.budgetCost} budget.",
        "Pending assignment in Smart Schedule.",
    )
    db.commit()
    db.refresh(ev)
    return serialize_event(ev)


@app.put("/api/events/{event_id}", response_model=EventOut)
def update_event(event_id: str, payload: EventUpdate, db: Session = Depends(get_db)):
    ev = db.query(Event).options(joinedload(Event.schedule)).filter(Event.id == event_id).first()
    if not ev:
        raise HTTPException(status_code=404, detail="Event not found")

    ev.name = payload.name
    ev.category = payload.category
    ev.attendees = payload.attendees
    ev.duration_hours = payload.durationHours
    ev.priority = payload.priority
    ev.budget_cost = payload.budgetCost
    ev.volunteers_required = payload.volunteersRequired
    ev.speaker = payload.speaker
    ev.status = payload.status
    db.commit()
    db.refresh(ev)
    return serialize_event(ev)


@app.patch("/api/events/{event_id}/toggle-complete", response_model=EventOut)
def toggle_event_complete(event_id: str, db: Session = Depends(get_db)):
    ev = db.query(Event).options(joinedload(Event.schedule)).filter(Event.id == event_id).first()
    if not ev:
        raise HTTPException(status_code=404, detail="Event not found")

    ev.status = "scheduled" if ev.status == "completed" else "completed"
    db.commit()
    db.refresh(ev)
    return serialize_event(ev)


@app.delete("/api/events/{event_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_event(event_id: str, db: Session = Depends(get_db)):
    ev = db.query(Event).filter(Event.id == event_id).first()
    if not ev:
        raise HTTPException(status_code=404, detail="Event not found")
    db.delete(ev)
    db.commit()


# --- Venues CRUD ---
@app.get("/api/venues", response_model=List[VenueOut])
def list_venues(db: Session = Depends(get_db)):
    return [serialize_venue(v) for v in db.query(Venue).all()]


@app.post("/api/venues", response_model=VenueOut, status_code=status.HTTP_201_CREATED)
def create_venue(payload: VenueCreate, db: Session = Depends(get_db)):
    venue = Venue(
        id=f"v-{uuid4().hex[:8]}",
        name=payload.name,
        capacity=payload.capacity,
        facilities=payload.facilities,
        available=payload.available,
        available_slots=payload.availableSlots,
    )
    db.add(venue)
    db.commit()
    db.refresh(venue)
    return serialize_venue(venue)


@app.put("/api/venues/{venue_id}", response_model=VenueOut)
def update_venue(venue_id: str, payload: VenueUpdate, db: Session = Depends(get_db)):
    venue = db.query(Venue).filter(Venue.id == venue_id).first()
    if not venue:
        raise HTTPException(status_code=404, detail="Venue not found")

    venue.name = payload.name
    venue.capacity = payload.capacity
    venue.facilities = payload.facilities
    venue.available = payload.available
    venue.available_slots = payload.availableSlots
    db.commit()
    db.refresh(venue)
    return serialize_venue(venue)


@app.delete("/api/venues/{venue_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_venue(venue_id: str, db: Session = Depends(get_db)):
    venue = db.query(Venue).filter(Venue.id == venue_id).first()
    if not venue:
        raise HTTPException(status_code=404, detail="Venue not found")

    schedules = db.query(ScheduleEntry).options(joinedload(ScheduleEntry.event)).filter(
        ScheduleEntry.venue_id == venue_id
    ).all()
    for sch in schedules:
        if sch.event and sch.event.status != "completed":
            sch.venue_id = None

    db.delete(venue)
    db.commit()


# --- Volunteers CRUD ---
@app.get("/api/volunteers", response_model=List[VolunteerOut])
def list_volunteers(db: Session = Depends(get_db)):
    return [serialize_volunteer(vol) for vol in db.query(Volunteer).all()]


@app.post("/api/volunteers", response_model=VolunteerOut, status_code=status.HTTP_201_CREATED)
def create_volunteer(payload: VolunteerCreate, db: Session = Depends(get_db)):
    vol = Volunteer(
        id=f"vol-{uuid4().hex[:8]}",
        name=payload.name,
        skills=payload.skills,
        max_assignments=payload.maxAssignments,
        available_slots=payload.availableSlots,
    )
    db.add(vol)
    db.commit()
    db.refresh(vol)
    return serialize_volunteer(vol)


@app.put("/api/volunteers/{volunteer_id}", response_model=VolunteerOut)
def update_volunteer(volunteer_id: str, payload: VolunteerUpdate, db: Session = Depends(get_db)):
    vol = db.query(Volunteer).filter(Volunteer.id == volunteer_id).first()
    if not vol:
        raise HTTPException(status_code=404, detail="Volunteer not found")

    vol.name = payload.name
    vol.skills = payload.skills
    vol.max_assignments = payload.maxAssignments
    vol.available_slots = payload.availableSlots
    db.commit()
    db.refresh(vol)
    return serialize_volunteer(vol)


@app.delete("/api/volunteers/{volunteer_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_volunteer(volunteer_id: str, db: Session = Depends(get_db)):
    vol = db.query(Volunteer).filter(Volunteer.id == volunteer_id).first()
    if not vol:
        raise HTTPException(status_code=404, detail="Volunteer not found")

    for sch in db.query(ScheduleEntry).all():
        if sch.volunteer_ids and volunteer_id in sch.volunteer_ids:
            sch.volunteer_ids = [vid for vid in sch.volunteer_ids if vid != volunteer_id]

    db.delete(vol)
    db.commit()


# --- Budget & Disruptions ---
@app.put("/api/budget")
def update_budget(payload: BudgetUpdate, db: Session = Depends(get_db)):
    budget = db.query(BudgetConfig).first()
    if not budget:
        budget = BudgetConfig(id=1, total_budget=payload.totalBudget)
        db.add(budget)
    else:
        budget.total_budget = payload.totalBudget
    db.commit()
    return {"totalBudget": budget.total_budget}


@app.post("/api/disruptions/speaker-cancel", response_model=FestivalStateOut)
def simulate_speaker_cancel(payload: SpeakerCancelRequest, db: Session = Depends(get_db)):
    ev = db.query(Event).filter(Event.id == payload.eventId).first()
    if not ev:
        raise HTTPException(status_code=404, detail="Event not found")

    ev.status = "disrupted"
    append_changelog(
        db,
        "disruption",
        f"Speaker Cancelled: {ev.name}",
        f'Speaker "{ev.speaker}" cancelled unexpectedly.',
        "Event marked as disrupted; ready for Phase 3 OR-Tools rescheduling.",
    )
    db.commit()
    return get_festival_state(db)


@app.post("/api/disruptions/venue-closure", response_model=FestivalStateOut)
def simulate_venue_closure(payload: VenueClosureRequest, db: Session = Depends(get_db)):
    venue = db.query(Venue).filter(Venue.id == payload.venueId).first()
    if not venue:
        raise HTTPException(status_code=404, detail="Venue not found")

    venue.available = False
    affected = 0
    schedules = (
        db.query(ScheduleEntry)
        .options(joinedload(ScheduleEntry.event))
        .filter(ScheduleEntry.venue_id == payload.venueId)
        .all()
    )
    for sch in schedules:
        if sch.event and sch.event.status == "scheduled":
            sch.event.status = "disrupted"
            sch.venue_id = None
            affected += 1

    append_changelog(
        db,
        "disruption",
        f"Venue Closed: {venue.name}",
        "Venue marked unavailable due to maintenance.",
        f"{affected} scheduled event(s) displaced (completed events remain locked).",
    )
    db.commit()
    return get_festival_state(db)


@app.post("/api/disruptions/budget-cut", response_model=FestivalStateOut)
def simulate_budget_cut(payload: BudgetCutRequest, db: Session = Depends(get_db)):
    budget = db.query(BudgetConfig).first()
    current = budget.total_budget if budget else 15000
    next_budget = max(0, current - payload.amount)
    if budget:
        budget.total_budget = next_budget
    else:
        db.add(BudgetConfig(id=1, total_budget=next_budget))

    append_changelog(
        db,
        "disruption",
        f"Sponsor Budget Reduced by ${payload.amount:,}",
        f"Total available festival budget dropped to ${next_budget:,}.",
        "Check Dashboard & Analytics to verify if events exceed the new budget cap.",
    )
    db.commit()
    return get_festival_state(db)
