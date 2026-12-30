"""CSV upload and threat prediction route."""

from typing import Annotated
from io import BytesIO

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile

from backend.auth import current_user_id

router = APIRouter(prefix="/api/detection", tags=["threat detection"])
UserId = Annotated[int, Depends(current_user_id)]
MAX_UPLOAD_BYTES = 10 * 1024 * 1024


@router.post("/analyze")
async def analyze_csv(_user_id: UserId, file: UploadFile = File(...)):
    if not file.filename or not file.filename.lower().endswith(".csv"):
        raise HTTPException(status_code=415, detail="Choose a CSV file.")
    contents = await file.read(MAX_UPLOAD_BYTES + 1)
    if len(contents) > MAX_UPLOAD_BYTES:
        raise HTTPException(status_code=413, detail="CSV files must be 10 MB or smaller.")
    try:
        # Load the numerical stack only for this route. Health and account routes
        # can still run on devices whose application-control policy blocks NumPy.
        import pandas as pd
        from ml.predict import predict_frame
    except ImportError as exc:
        raise HTTPException(
            status_code=503,
            detail="CSV analysis is unavailable because a Python data-science dependency could not load. The local Windows application-control policy may be blocking NumPy. Ask the device administrator to approve the trusted package.",
        ) from exc
    try:
        frame = pd.read_csv(BytesIO(contents))
    except (UnicodeDecodeError, pd.errors.ParserError, ValueError) as exc:
        raise HTTPException(status_code=400, detail="The file could not be read as a CSV.") from exc
    if frame.empty:
        raise HTTPException(status_code=400, detail="The CSV has no data rows.")
    try:
        return predict_frame(frame)
    except FileNotFoundError as exc:
        raise HTTPException(status_code=503, detail="The threat model has not been trained yet. Add labeled network data and run the training command.") from exc
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc

