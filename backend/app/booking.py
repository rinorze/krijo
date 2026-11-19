"""Booking availability: which intro-call slots are free, in the studio's local time."""

from datetime import date, datetime, time, timedelta, timezone

from sqlalchemy import select
from sqlalchemy.orm import Session

from .db import utcnow
from .models import Booking
from .site_settings import get_setting
from .util import local_tz


def _hm(s: str) -> time:
    h, m = s.split(":")
    return time(int(h), int(m))


def _busy(db: Session, start: datetime, end: datetime) -> list[Booking]:
    return list(
        db.scalars(
            select(Booking).where(
                Booking.status != "cancelled",
                Booking.starts_at < end,
                Booking.ends_at > start,
            )
        )
    )


def available_slots(db: Session, start_day: date | None = None, days: int | None = None) -> list[dict]:
    cfg = get_setting(db, "booking")
    tz = local_tz(db)
    now = utcnow()
    earliest = now + timedelta(hours=int(cfg["min_notice_hours"]))
    first = start_day or now.astimezone(tz).date()
    horizon = int(days or cfg["horizon_days"])
    length = timedelta(minutes=int(cfg["length_min"]))
    step = length + timedelta(minutes=int(cfg["buffer_min"]))
    buffer = timedelta(minutes=int(cfg["buffer_min"]))
    open_days = set(int(d) for d in cfg["days"])
    t_from, t_to = _hm(cfg["from"]), _hm(cfg["to"])

    range_start = datetime.combine(first, time(0), tz).astimezone(timezone.utc)
    range_end = datetime.combine(first + timedelta(days=horizon), time(0), tz).astimezone(timezone.utc)
    taken = _busy(db, range_start, range_end)

    out = []
    for i in range(horizon):
        day = first + timedelta(days=i)
        if day.weekday() not in open_days:
            continue
        day_bookings = [b for b in taken if b.starts_at.astimezone(tz).date() == day]
        full = len(day_bookings) >= int(cfg["max_per_day"])
        slots = []
        cursor = datetime.combine(day, t_from, tz)
        last_start = datetime.combine(day, t_to, tz) - length
        while cursor <= last_start:
            s_utc = cursor.astimezone(timezone.utc)
            e_utc = s_utc + length
            clash = any(b.starts_at - buffer < e_utc and b.ends_at + buffer > s_utc for b in day_bookings)
            if not full and not clash and s_utc >= earliest:
                slots.append(cursor.strftime("%H:%M"))
            cursor += step
        out.append({"date": day.isoformat(), "weekday": day.weekday(), "full": full or not slots, "slots": slots})
    return out


def slot_to_utc(db: Session, day: date, hhmm: str) -> tuple[datetime, datetime]:
    cfg = get_setting(db, "booking")
    tz = local_tz(db)
    start = datetime.combine(day, _hm(hhmm), tz).astimezone(timezone.utc)
    return start, start + timedelta(minutes=int(cfg["length_min"]))


def is_slot_free(db: Session, day: date, hhmm: str) -> bool:
    for d in available_slots(db, day, 1):
        if d["date"] == day.isoformat():
            return hhmm in d["slots"]
    return False


def ics(booking: Booking, summary: str, description: str) -> bytes:
    def f(dt: datetime) -> str:
        return dt.astimezone(timezone.utc).strftime("%Y%m%dT%H%M%SZ")

    def esc(s: str) -> str:
        return s.replace("\\", "\\\\").replace(";", "\\;").replace(",", "\\,").replace("\n", "\\n")

    lines = [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//Krijo Studio//Bookings//SQ",
        "METHOD:PUBLISH",
        "BEGIN:VEVENT",
        f"UID:booking-{booking.id}@krijo.studio",
        f"DTSTAMP:{f(utcnow())}",
        f"DTSTART:{f(booking.starts_at)}",
        f"DTEND:{f(booking.ends_at)}",
        f"SUMMARY:{esc(summary)}",
        f"DESCRIPTION:{esc(description)}",
        "END:VEVENT",
        "END:VCALENDAR",
    ]
    return ("\r\n".join(lines) + "\r\n").encode()
