from datetime import datetime, timezone
from sqlalchemy import Boolean, Column, DateTime, ForeignKey, Integer, JSON, String
from sqlalchemy.orm import relationship

from .database import Base


def utc_now():
    return datetime.now(timezone.utc)


class Venue(Base):
    __tablename__ = "venues"

    id = Column(String(64), primary_key=True, index=True)
    name = Column(String(150), nullable=False)
    capacity = Column(Integer, nullable=False)
    facilities = Column(JSON, nullable=False, default=list)
    available = Column(Boolean, nullable=False, default=True)
    available_slots = Column(JSON, nullable=False, default=list)

    schedules = relationship("ScheduleEntry", back_populates="venue")


class Volunteer(Base):
    __tablename__ = "volunteers"

    id = Column(String(64), primary_key=True, index=True)
    name = Column(String(150), nullable=False)
    skills = Column(JSON, nullable=False, default=list)
    max_assignments = Column(Integer, nullable=False)
    available_slots = Column(JSON, nullable=False, default=list)


class Event(Base):
    __tablename__ = "events"

    id = Column(String(64), primary_key=True, index=True)
    name = Column(String(200), nullable=False)
    category = Column(String(80), nullable=False)
    attendees = Column(Integer, nullable=False)
    duration_hours = Column(Integer, nullable=False)
    priority = Column(String(32), nullable=False)
    budget_cost = Column(Integer, nullable=False)
    volunteers_required = Column(Integer, nullable=False)
    speaker = Column(String(150), nullable=False, default="TBA")
    status = Column(String(32), nullable=False, default="scheduled")

    schedule = relationship(
        "ScheduleEntry",
        back_populates="event",
        uselist=False,
        cascade="all, delete-orphan",
    )


class ScheduleEntry(Base):
    __tablename__ = "schedules"

    id = Column(String(64), primary_key=True, index=True)
    event_id = Column(String(64), ForeignKey("events.id", ondelete="CASCADE"), unique=True, nullable=False)
    slot_id = Column(String(32), nullable=True)
    venue_id = Column(String(64), ForeignKey("venues.id", ondelete="SET NULL"), nullable=True)
    volunteer_ids = Column(JSON, nullable=False, default=list)

    event = relationship("Event", back_populates="schedule")
    venue = relationship("Venue", back_populates="schedules")


class BudgetConfig(Base):
    __tablename__ = "budgets"

    id = Column(Integer, primary_key=True, default=1)
    total_budget = Column(Integer, nullable=False)
    updated_at = Column(DateTime(timezone=True), nullable=False, default=utc_now, onupdate=utc_now)


class ChangeLogEntry(Base):
    __tablename__ = "change_logs"

    id = Column(String(64), primary_key=True, index=True)
    timestamp = Column(String(64), nullable=False)
    type = Column(String(40), nullable=False)
    title = Column(String(200), nullable=False)
    description = Column(String(500), nullable=False)
    impact = Column(String(500), nullable=False)
    created_at = Column(DateTime(timezone=True), nullable=False, default=utc_now)
