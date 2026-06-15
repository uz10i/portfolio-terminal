from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional

from ..models.database import get_db
from ..models.models import Lot
from ..schemas.schemas import LotCreate, LotResponse

router = APIRouter(prefix="/api/lots", tags=["lots"])


@router.get("/", response_model=List[LotResponse])
def get_lots(owner_id: Optional[int] = Query(None), db: Session = Depends(get_db)):
    query = db.query(Lot)
    if owner_id:
        query = query.filter(Lot.owner_id == owner_id)
    return query.all()


@router.post("/", response_model=LotResponse)
def create_lot(lot: LotCreate, db: Session = Depends(get_db)):
    db_lot = Lot(**lot.model_dump())
    db.add(db_lot)
    db.commit()
    db.refresh(db_lot)
    return db_lot


@router.put("/{lot_id}", response_model=LotResponse)
def update_lot(lot_id: int, lot: LotCreate, db: Session = Depends(get_db)):
    db_lot = db.query(Lot).filter(Lot.id == lot_id).first()
    if not db_lot:
        raise HTTPException(status_code=404, detail="Lot not found")
    for key, value in lot.model_dump().items():
        setattr(db_lot, key, value)
    db.commit()
    db.refresh(db_lot)
    return db_lot


@router.delete("/{lot_id}")
def delete_lot(lot_id: int, db: Session = Depends(get_db)):
    db_lot = db.query(Lot).filter(Lot.id == lot_id).first()
    if not db_lot:
        raise HTTPException(status_code=404, detail="Lot not found")
    db.delete(db_lot)
    db.commit()
    return {"message": "Lot deleted"}
