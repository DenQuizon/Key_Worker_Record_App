import os
from fastapi import FastAPI, HTTPException, Depends, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from pydantic import BaseModel
from typing import Optional, List
import database_utils as db_manager
import database
import pdf_service
import jwt
from datetime import datetime, timedelta
import logging

# Initialize DB
database.initialize_db()

app = FastAPI()

# CORS
origins = [
    "http://localhost:3000",
    "http://localhost:8000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Secret key for JWT (in production, use environment variable)
SECRET_KEY = "your-secret-key-super-secret"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60

# --- Models ---
class Token(BaseModel):
    access_token: str
    token_type: str
    user_id: int
    username: str
    role: str
    first_login: int

class LoginRequest(BaseModel):
    username: str
    password: str

class ServiceUser(BaseModel):
    id: int
    name: str
    date_of_birth: Optional[str] = None

class FormData(BaseModel):
    service_user_id: int
    form_month_year: str
    month: str
    year: str
    # All other fields are optional as they map to the big dict
    key_worker_name: Optional[str] = ""
    session_datetime: Optional[str] = ""
    weight: Optional[str] = ""
    bp: Optional[str] = ""
    weight_bp_comments: Optional[str] = ""
    health_concerns: Optional[str] = ""
    health_concerns_comments: Optional[str] = ""
    nails_check: Optional[str] = ""
    nails_date: Optional[str] = ""
    nails_comments: Optional[str] = ""
    hair_check: Optional[str] = ""
    hair_date: Optional[str] = ""
    hair_comments: Optional[str] = ""
    mar_sheets_check: Optional[str] = ""
    mar_sheets_comments: Optional[str] = ""
    finance_cash_box: Optional[str] = ""
    finance_top_up: Optional[str] = ""
    finance_take_out: Optional[str] = ""
    finance_diary_datetime: Optional[str] = ""
    finance_diary_staff: Optional[str] = ""
    shop_q1_toiletries: Optional[str] = ""
    shop_q1_comments: Optional[str] = ""
    shop_q2_clothes: Optional[str] = ""
    shop_q2_comments: Optional[str] = ""
    shop_q3_personal_items: Optional[str] = ""
    shop_q3_comments: Optional[str] = ""
    caredocs_contacts: Optional[str] = ""
    caredocs_careplan: Optional[str] = ""
    caredocs_meds: Optional[str] = ""
    caredocs_bodymap: Optional[str] = ""
    caredocs_charts: Optional[str] = ""
    health_plan_file: Optional[str] = ""
    actions_required: Optional[str] = ""
    family_comm_made: Optional[str] = ""
    family_comm_datetime: Optional[str] = ""
    family_comm_reason: Optional[str] = ""
    family_comm_issues: Optional[str] = ""
    current_goal: Optional[str] = ""
    last_goal_progress: Optional[str] = ""
    feeling_response: Optional[str] = ""
    happy_response: Optional[str] = ""
    other_notes: Optional[str] = ""
    feeling_icons_selected: Optional[str] = ""
    care_icons_selected: Optional[str] = ""
    
    # Extra fields for logic
    service_user_name: Optional[str] = ""
    appointments: Optional[List[dict]] = []

# --- Auth Helper ---
def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

# --- Endpoints ---

@app.post("/token", response_model=Token)
async def login_for_access_token(form_data: LoginRequest):
    user = db_manager.verify_user(form_data.username, form_data.password)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    access_token = create_access_token(
        data={"sub": user["username"], "id": user["id"], "role": user["role"]}
    )
    return {
        "access_token": access_token, 
        "token_type": "bearer",
        "user_id": user["id"],
        "username": user["username"],
        "role": user["role"],
        "first_login": user["first_login"]
    }

@app.get("/service-users")
async def get_service_users():
    users = db_manager.get_all_service_users()
    # Convert tuple to list of dicts
    return [{"id": u[0], "name": u[1], "dob": u[2]} for u in users]

@app.get("/forms/{user_id}/{month}/{year}")
async def get_form(user_id: int, month: str, year: str):
    form_month_year = f"{month} {year}"
    data = db_manager.get_form_data(user_id, form_month_year)
    
    if not data:
        # Check if we should carry over previous month
        # Logic: If no data exists, client can request previous month data separately or we return empty
        return {"found": False, "data": None}
    
    # Get appointments
    form_id = data['id']
    appt_tuples = db_manager.get_appointments(form_id)
    appointments = []
    for appt in appt_tuples:
        # appt tuple: name, last_seen, next_due, booked
        appointments.append({
            "name": appt[0],
            "last_seen": appt[1],
            "next_due": appt[2],
            "booked": appt[3]
        })
    
    data['appointments'] = appointments
    return {"found": True, "data": data}

@app.get("/forms/previous/{user_id}/{month}/{year}")
async def get_previous_form(user_id: int, month: str, year: str):
    # Logic to calculate previous month from string "Month Year" is tricky without date parsing
    # Use helper
    try:
        current_date = datetime.strptime(f"01-{month}-{year}", "%d-%B-%Y")
        prev_month_date = (current_date.replace(day=1) - timedelta(days=1))
        prev_month_name = prev_month_date.strftime("%B")
        prev_year = str(prev_month_date.year)
        prev_form_month_year = f"{prev_month_name} {prev_year}"
        
        data = db_manager.get_form_data(user_id, prev_form_month_year)
        if data:
            form_id = data['id']
            appt_tuples = db_manager.get_appointments(form_id)
            appointments = [{"name": a[0], "last_seen": a[1], "next_due": a[2], "booked": a[3]} for a in appt_tuples]
            data['appointments'] = appointments
            return {"found": True, "data": data, "month_year": prev_form_month_year}
        return {"found": False}
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid date")

@app.post("/forms")
async def save_form(form: FormData):
    print(f"Saving form for user {form.service_user_name}")
    form_dict = form.dict()
    
    # Remove appointments from main dict for SQLite save
    appointments = form_dict.pop('appointments', [])
    
    # 1. Save main form data
    current_user = "WebUser" # TODO: Extract from JWT
    form_id = db_manager.save_form_data(form_dict, current_user)
    
    if not form_id:
        raise HTTPException(status_code=500, detail="Failed to save form data")
        
    # 2. Save appointments
    # db_manager expects list of tuples: (name, last_seen, next_due, booked)
    appt_list = []
    if appointments:
        for a in appointments:
            appt_list.append((a.get('name'), a.get('last_seen'), a.get('next_due'), a.get('booked')))
            
    db_manager.save_appointments(form_id, appt_list)
    
    return {"success": True, "form_id": form_id}

@app.post("/generate-pdf")
async def generate_pdf_endpoint(form: FormData):
    form_dict = form.dict()
    success, result = pdf_service.generate_pdf(form_dict)
    
    if success:
        return FileResponse(result, filename=os.path.basename(result), media_type='application/pdf')
    else:
        raise HTTPException(status_code=500, detail=f"PDF generation failed: {result}")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
