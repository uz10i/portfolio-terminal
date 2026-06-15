from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from ..models.database import get_db
from ..models.models import Analysis
from ..schemas.schemas import AnalysisCreate, AnalysisUpdate, AnalysisResponse

router = APIRouter(prefix="/api/analyses", tags=["analyses"])


@router.get("/", response_model=List[AnalysisResponse])
def get_analyses(db: Session = Depends(get_db)):
    return db.query(Analysis).order_by(Analysis.updated_at.desc()).all()


@router.get("/{analysis_id}", response_model=AnalysisResponse)
def get_analysis(analysis_id: int, db: Session = Depends(get_db)):
    analysis = db.query(Analysis).filter(Analysis.id == analysis_id).first()
    if not analysis:
        raise HTTPException(status_code=404, detail="Analysis not found")
    return analysis


@router.get("/ticker/{ticker}", response_model=AnalysisResponse)
def get_analysis_by_ticker(ticker: str, db: Session = Depends(get_db)):
    analysis = db.query(Analysis).filter(Analysis.ticker == ticker.upper()).first()
    if not analysis:
        raise HTTPException(status_code=404, detail="Analysis not found for ticker")
    return analysis


@router.post("/", response_model=AnalysisResponse)
def create_analysis(analysis: AnalysisCreate, db: Session = Depends(get_db)):
    db_analysis = Analysis(**analysis.model_dump())
    db_analysis.ticker = db_analysis.ticker.upper()
    db.add(db_analysis)
    db.commit()
    db.refresh(db_analysis)
    return db_analysis


@router.put("/{analysis_id}", response_model=AnalysisResponse)
def update_analysis(analysis_id: int, analysis: AnalysisUpdate, db: Session = Depends(get_db)):
    db_analysis = db.query(Analysis).filter(Analysis.id == analysis_id).first()
    if not db_analysis:
        raise HTTPException(status_code=404, detail="Analysis not found")
    update_data = analysis.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        if value is not None:
            setattr(db_analysis, key, value)
    db.commit()
    db.refresh(db_analysis)
    return db_analysis


@router.delete("/{analysis_id}")
def delete_analysis(analysis_id: int, db: Session = Depends(get_db)):
    db_analysis = db.query(Analysis).filter(Analysis.id == analysis_id).first()
    if not db_analysis:
        raise HTTPException(status_code=404, detail="Analysis not found")
    db.delete(db_analysis)
    db.commit()
    return {"message": "Analysis deleted"}
