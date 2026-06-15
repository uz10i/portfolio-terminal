from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from ..models.database import get_db
from ..models.models import Instrument
from ..schemas.schemas import InstrumentCreate, InstrumentResponse

router = APIRouter(prefix="/api/instruments", tags=["instruments"])


@router.get("/", response_model=List[InstrumentResponse])
def get_instruments(db: Session = Depends(get_db)):
    return db.query(Instrument).all()


@router.post("/", response_model=InstrumentResponse)
def create_instrument(instrument: InstrumentCreate, db: Session = Depends(get_db)):
    db_instrument = Instrument(**instrument.model_dump())
    db_instrument.ticker = db_instrument.ticker.upper()
    db.add(db_instrument)
    db.commit()
    db.refresh(db_instrument)
    return db_instrument


@router.put("/{instrument_id}", response_model=InstrumentResponse)
def update_instrument(instrument_id: int, instrument: InstrumentCreate, db: Session = Depends(get_db)):
    db_inst = db.query(Instrument).filter(Instrument.id == instrument_id).first()
    if not db_inst:
        raise HTTPException(status_code=404, detail="Instrument not found")
    for key, value in instrument.model_dump().items():
        setattr(db_inst, key, value)
    db.commit()
    db.refresh(db_inst)
    return db_inst


@router.delete("/{instrument_id}")
def delete_instrument(instrument_id: int, db: Session = Depends(get_db)):
    db_inst = db.query(Instrument).filter(Instrument.id == instrument_id).first()
    if not db_inst:
        raise HTTPException(status_code=404, detail="Instrument not found")
    db.delete(db_inst)
    db.commit()
    return {"message": "Instrument deleted"}
