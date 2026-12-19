from typing import List, Literal, Optional
from pydantic import BaseModel, Field, field_validator


EventPriority = Literal["High", "Medium", "Low"]
EventStatus = Literal["scheduled", "completed", "disrupted", "cancelled"]


class EventBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=200)
    category: str = Field(..., min_length=1, max_length=80)
    attendees: int = Field(..., gt=0)
    durationHours: int = Field(..., gt=0, le=24)
    priority: EventPriority = "Medium"
    budgetCost: int = Field(..., ge=0)
    volunteersRequired: int = Field(..., ge=0)
    speaker: str = Field(default="TBA", max_length=150)
    status: EventStatus = "scheduled"

    @field_validator("name", "category", "speaker")
    @classmethod
    def strip_non_empty(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Field cannot be blank")
        return cleaned


class EventCreate(EventBase):
    pass


class EventUpdate(EventBase):
    pass


class EventOut(EventBase):
    id: str
    assignedSlot: Optional[str] = None
    assignedVenueId: Optional[str] = None
    assignedVolunteerIds: List[str] = Field(default_factory=list)


class VenueBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=150)
    capacity: int = Field(..., gt=0)
    facilities: List[str] = Field(default_factory=list)
    available: bool = True
    availableSlots: List[str] = Field(default_factory=list)

    @field_validator("name")
    @classmethod
    def strip_name(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Venue name cannot be blank")
        return cleaned


class VenueCreate(VenueBase):
    pass


class VenueUpdate(VenueBase):
    pass


class VenueOut(VenueBase):
    id: str


class VolunteerBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=150)
    skills: List[str] = Field(default_factory=list)
    maxAssignments: int = Field(..., ge=1, le=20)
    availableSlots: List[str] = Field(default_factory=list)

    @field_validator("name")
    @classmethod
    def strip_name(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Volunteer name cannot be blank")
        return cleaned


class VolunteerCreate(VolunteerBase):
    pass


class VolunteerUpdate(VolunteerBase):
    pass


class VolunteerOut(VolunteerBase):
    id: str


class BudgetUpdate(BaseModel):
    totalBudget: int = Field(..., ge=0)


class ChangeLogOut(BaseModel):
    id: str
    timestamp: str
    type: str
    title: str
    description: str
    impact: str


class SpeakerCancelRequest(BaseModel):
    eventId: str = Field(..., min_length=1)


class VenueClosureRequest(BaseModel):
    venueId: str = Field(..., min_length=1)


class BudgetCutRequest(BaseModel):
    amount: int = Field(..., gt=0)


class FestivalStateOut(BaseModel):
    events: List[EventOut]
    venues: List[VenueOut]
    volunteers: List[VolunteerOut]
    totalBudget: int
    changelog: List[ChangeLogOut]
