from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from backend.database import get_db
from backend import schemas, crud, models
from backend.intent_engine import parse_voice_command, execute_confirmed_intent

router = APIRouter(prefix="/api/voice", tags=["Voice Engine"])

@router.post("/parse", response_model=schemas.VoiceResponse)
def parse_voice(request: schemas.VoiceParseRequest, db: Session = Depends(get_db)):
    if not request.transcript.strip():
        raise HTTPException(status_code=400, detail="Voice transcript cannot be empty")
    
    result = parse_voice_command(
        transcript=request.transcript, 
        language=request.language or "hi-IN",
        db=db
    )
    return result

@router.post("/confirm-execute", response_model=schemas.VoiceResponse)
def confirm_and_execute_voice(
    request: schemas.VoiceConfirmExecuteRequest, 
    db: Session = Depends(get_db)
):
    result = execute_confirmed_intent(
        db=db,
        intent=request.intent,
        parameters=request.parameters,
        transcript=request.transcript,
        language=request.language or "hi-IN"
    )
    return result

@router.get("/history")
def get_voice_command_history(limit: int = 20, db: Session = Depends(get_db)):
    logs = crud.get_voice_history(db, limit=limit)
    return logs
