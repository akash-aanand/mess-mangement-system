from fastapi import FastAPI, APIRouter, HTTPException, Body
from fastapi.responses import StreamingResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone
import csv
import io

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# ============= MODELS =============

class LoginRequest(BaseModel):
    email: str
    password: str

class LoginResponse(BaseModel):
    success: bool
    user: Optional[dict] = None
    message: Optional[str] = None

class Student(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    rollNumber: str
    email: str
    plan: str  # 'Monthly' or 'Per-Meal'
    walletBalance: float
    roomNo: Optional[str] = None
    batch: Optional[str] = None
    year: Optional[str] = None
    paymentStatus: Optional[str] = "Paid"  # 'Paid' or 'Unpaid'
    attendanceHistory: List[dict] = Field(default_factory=list)
    transactions: List[dict] = Field(default_factory=list)

class StudentCreate(BaseModel):
    name: str
    rollNumber: str
    email: str
    plan: str
    walletBalance: float = 0
    roomNo: Optional[str] = None
    batch: Optional[str] = None
    year: Optional[str] = None
    paymentStatus: Optional[str] = "Paid"

class WalletUpdate(BaseModel):
    amount: float
    description: str

class Menu(BaseModel):
    model_config = ConfigDict(extra="ignore")
    day: str
    breakfast: str
    lunch: str
    dinner: str

class MenuUpdate(BaseModel):
    content: str

class Feedback(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    studentId: str
    studentName: str
    meal: str
    rating: int
    comment: str
    date: str

class FeedbackCreate(BaseModel):
    studentId: str
    studentName: str
    meal: str
    rating: int
    comment: str

class Notice(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    content: str
    priority: str  # 'Urgent' or 'Info'
    date: str

class NoticeCreate(BaseModel):
    title: str
    content: str
    priority: str

class AttendanceRecord(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    studentId: str
    studentName: str
    rollNumber: str
    date: str
    meal: str
    status: str  # 'Present' or 'Absent'
    timestamp: str

class AttendanceMark(BaseModel):
    studentId: str
    meal: str

class AbsenceMark(BaseModel):
    studentId: str
    date: str
    meal: str

# ============= AUTH ROUTES =============

@api_router.post("/auth/login", response_model=LoginResponse)
async def login(credentials: LoginRequest):
    # Simple authentication logic
    if credentials.email == "admin@mess.com" and credentials.password == "admin":
        return LoginResponse(success=True, user={"name": "Admin User", "role": "admin", "email": credentials.email})
    elif credentials.email == "student@mess.com" and credentials.password == "student":
        # Get a student from DB
        student = await db.students.find_one({"email": credentials.email}, {"_id": 0})
        if not student:
            # Create demo student if not exists
            student = {
                "id": str(uuid.uuid4()),
                "name": "Alex Turner",
                "rollNumber": "12345",
                "email": "student@mess.com",
                "plan": "Monthly",
                "walletBalance": 1250.0,
                "roomNo": "B-201",
                "batch": "2024",
                "year": "2nd Year",
                "paymentStatus": "Paid",
                "attendanceHistory": [],
                "transactions": [
                    {"date": "2024-06-15", "description": "Wallet Top-up", "amount": 1000.0},
                    {"date": "2024-06-15", "description": "Lunch", "amount": -75.0},
                    {"date": "2024-06-14", "description": "Dinner", "amount": -75.0},
                    {"date": "2024-06-14", "description": "Monthly Subscription", "amount": -3000.0}
                ]
            }
            await db.students.insert_one(student)
        return LoginResponse(success=True, user={"name": student["name"], "role": "student", "email": credentials.email, "studentId": student["id"]})
    elif credentials.email == "staff@mess.com" and credentials.password == "staff":
        return LoginResponse(success=True, user={"name": "Mess Staff", "role": "staff", "email": credentials.email})
    else:
        return LoginResponse(success=False, message="Invalid credentials")

# ============= STUDENT ROUTES =============

@api_router.get("/students", response_model=List[Student])
async def get_students():
    students = await db.students.find({}, {"_id": 0}).to_list(1000)
    return students

@api_router.get("/students/{student_id}", response_model=Student)
async def get_student(student_id: str):
    student = await db.students.find_one({"id": student_id}, {"_id": 0})
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    return student

@api_router.post("/students", response_model=Student)
async def create_student(student: StudentCreate):
    student_dict = student.model_dump()
    student_obj = Student(**student_dict)
    doc = student_obj.model_dump()
    await db.students.insert_one(doc)
    return student_obj

@api_router.put("/students/{student_id}", response_model=Student)
async def update_student(student_id: str, student: StudentCreate):
    student_dict = student.model_dump()
    result = await db.students.update_one(
        {"id": student_id},
        {"$set": student_dict}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Student not found")
    updated_student = await db.students.find_one({"id": student_id}, {"_id": 0})
    return updated_student

@api_router.delete("/students/{student_id}")
async def delete_student(student_id: str):
    result = await db.students.delete_one({"id": student_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Student not found")
    return {"success": True, "message": "Student deleted"}

@api_router.post("/students/{student_id}/wallet")
async def update_wallet(student_id: str, wallet_update: WalletUpdate):
    student = await db.students.find_one({"id": student_id}, {"_id": 0})
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    
    new_balance = student["walletBalance"] + wallet_update.amount
    new_transaction = {
        "date": datetime.now(timezone.utc).strftime("%Y-%m-%d"),
        "description": wallet_update.description,
        "amount": wallet_update.amount
    }
    
    # Update payment status based on balance
    payment_status = "Paid" if new_balance >= 0 else "Unpaid"
    
    await db.students.update_one(
        {"id": student_id},
        {
            "$set": {"walletBalance": new_balance, "paymentStatus": payment_status},
            "$push": {"transactions": new_transaction}
        }
    )
    
    return {"success": True, "newBalance": new_balance}

@api_router.get("/students/export/csv")
async def export_students_csv():
    """Export all students to CSV"""
    students = await db.students.find({}, {"_id": 0}).to_list(1000)
    
    # Create CSV in memory
    output = io.StringIO()
    writer = csv.DictWriter(output, fieldnames=[
        'name', 'rollNumber', 'email', 'batch', 'year', 'plan', 
        'walletBalance', 'paymentStatus', 'roomNo'
    ])
    
    writer.writeheader()
    for student in students:
        writer.writerow({
            'name': student.get('name', ''),
            'rollNumber': student.get('rollNumber', ''),
            'email': student.get('email', ''),
            'batch': student.get('batch', ''),
            'year': student.get('year', ''),
            'plan': student.get('plan', ''),
            'walletBalance': student.get('walletBalance', 0),
            'paymentStatus': student.get('paymentStatus', 'Paid'),
            'roomNo': student.get('roomNo', '')
        })
    
    output.seek(0)
    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=students.csv"}
    )

# ============= MENU ROUTES =============

@api_router.get("/menu", response_model=List[Menu])
async def get_menu():
    menu = await db.menu.find({}, {"_id": 0}).to_list(7)
    if not menu:
        # Initialize default menu
        default_menu = [
            {"day": "Monday", "breakfast": "Poha, Jalebi", "lunch": "Roti, Dal, Rice, Sabji", "dinner": "Paneer Butter Masala"},
            {"day": "Tuesday", "breakfast": "Upma", "lunch": "Chole Bhature", "dinner": "Mix Veg, Roti"},
            {"day": "Wednesday", "breakfast": "Idli Sambar", "lunch": "Rajma Chawal", "dinner": "Aloo Gobi, Roti"},
            {"day": "Thursday", "breakfast": "Aloo Paratha", "lunch": "Kadhi Pakoda, Rice", "dinner": "Dal Makhani, Roti"},
            {"day": "Friday", "breakfast": "Dosa", "lunch": "Veg Biryani, Raita", "dinner": "Chana Masala, Puri"},
            {"day": "Saturday", "breakfast": "Masala Oats", "lunch": "Pav Bhaji", "dinner": "Special Thali"},
            {"day": "Sunday", "breakfast": "Puri Sabji", "lunch": "Non-Veg/Paneer Special", "dinner": "Light Khichdi"}
        ]
        await db.menu.insert_many(default_menu)
        menu = default_menu
    return menu

@api_router.put("/menu/{day}/{meal}")
async def update_menu(day: str, meal: str, update: MenuUpdate):
    field = f"{meal.lower()}"
    result = await db.menu.update_one(
        {"day": day},
        {"$set": {field: update.content}}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Menu entry not found")
    return {"success": True, "message": "Menu updated"}

# ============= FEEDBACK ROUTES =============

@api_router.get("/feedback", response_model=List[Feedback])
async def get_feedback():
    feedback = await db.feedback.find({}, {"_id": 0}).to_list(1000)
    return feedback

@api_router.post("/feedback", response_model=Feedback)
async def create_feedback(feedback: FeedbackCreate):
    feedback_dict = feedback.model_dump()
    feedback_dict["date"] = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    feedback_obj = Feedback(**feedback_dict)
    doc = feedback_obj.model_dump()
    await db.feedback.insert_one(doc)
    return feedback_obj

# ============= NOTICE ROUTES =============

@api_router.get("/notices", response_model=List[Notice])
async def get_notices():
    notices = await db.notices.find({}, {"_id": 0}).to_list(1000)
    return notices

@api_router.post("/notices", response_model=Notice)
async def create_notice(notice: NoticeCreate):
    notice_dict = notice.model_dump()
    notice_dict["date"] = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    notice_obj = Notice(**notice_dict)
    doc = notice_obj.model_dump()
    await db.notices.insert_one(doc)
    return notice_obj

@api_router.put("/notices/{notice_id}", response_model=Notice)
async def update_notice(notice_id: str, notice: NoticeCreate):
    notice_dict = notice.model_dump()
    result = await db.notices.update_one(
        {"id": notice_id},
        {"$set": notice_dict}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Notice not found")
    updated_notice = await db.notices.find_one({"id": notice_id}, {"_id": 0})
    return updated_notice

@api_router.delete("/notices/{notice_id}")
async def delete_notice(notice_id: str):
    result = await db.notices.delete_one({"id": notice_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Notice not found")
    return {"success": True, "message": "Notice deleted"}

# ============= ATTENDANCE ROUTES =============

@api_router.get("/attendance/student/{student_id}")
async def get_student_attendance(student_id: str):
    attendance = await db.attendance.find({"studentId": student_id}, {"_id": 0}).to_list(1000)
    return attendance

@api_router.post("/attendance/mark")
async def mark_attendance(attendance: AttendanceMark):
    student = await db.students.find_one({"id": attendance.studentId}, {"_id": 0})
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    
    today = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    
    # Check if already marked
    existing = await db.attendance.find_one({
        "studentId": attendance.studentId,
        "date": today,
        "meal": attendance.meal
    })
    
    if existing:
        return {"success": False, "message": "Already checked in for this meal"}
    
    record = AttendanceRecord(
        studentId=student["id"],
        studentName=student["name"],
        rollNumber=student["rollNumber"],
        date=today,
        meal=attendance.meal,
        status="Present",
        timestamp=datetime.now(timezone.utc).isoformat()
    )
    
    await db.attendance.insert_one(record.model_dump())
    
    # Deduct from wallet for Per-Meal plan
    if student["plan"] == "Per-Meal":
        meal_cost = -75.0
        new_balance = student["walletBalance"] + meal_cost
        payment_status = "Paid" if new_balance >= 0 else "Unpaid"
        
        await db.students.update_one(
            {"id": attendance.studentId},
            {
                "$inc": {"walletBalance": meal_cost},
                "$set": {"paymentStatus": payment_status},
                "$push": {
                    "transactions": {
                        "date": today,
                        "description": f"{attendance.meal}",
                        "amount": meal_cost
                    }
                }
            }
        )
    
    return {"success": True, "message": "Attendance marked"}

@api_router.post("/attendance/absence")
async def mark_absence(absence: AbsenceMark):
    student = await db.students.find_one({"id": absence.studentId}, {"_id": 0})
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    
    # Check if already marked
    existing = await db.attendance.find_one({
        "studentId": absence.studentId,
        "date": absence.date,
        "meal": absence.meal
    })
    
    if existing:
        # Update to Absent
        await db.attendance.update_one(
            {"studentId": absence.studentId, "date": absence.date, "meal": absence.meal},
            {"$set": {"status": "Absent"}}
        )
    else:
        # Create new absent record
        record = AttendanceRecord(
            studentId=student["id"],
            studentName=student["name"],
            rollNumber=student["rollNumber"],
            date=absence.date,
            meal=absence.meal,
            status="Absent",
            timestamp=datetime.now(timezone.utc).isoformat()
        )
        await db.attendance.insert_one(record.model_dump())
    
    return {"success": True, "message": "Absence marked"}

@api_router.get("/stats/dashboard")
async def get_dashboard_stats():
    total_students = await db.students.count_documents({})
    
    today = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    today_attendance = await db.attendance.count_documents({"date": today, "status": "Present"})
    
    # Get students with negative balance
    students_with_dues = await db.students.find({"walletBalance": {"$lt": 0}}, {"_id": 0}).to_list(1000)
    pending_dues = len(students_with_dues)
    
    # Calculate average rating from last 7 days
    feedback_list = await db.feedback.find({}, {"_id": 0}).to_list(1000)
    if feedback_list:
        avg_rating = sum(f["rating"] for f in feedback_list) / len(feedback_list)
    else:
        avg_rating = 0
    
    return {
        "totalStudents": total_students,
        "todayAttendance": today_attendance,
        "pendingDues": pending_dues,
        "averageRating": round(avg_rating, 1)
    }

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()

@app.on_event("startup")
async def init_sample_data():
    """Initialize sample data if collections are empty"""
    
    # Initialize students with more diverse data
    if await db.students.count_documents({}) == 0:
        sample_students = [
            {
                "id": str(uuid.uuid4()),
                "name": "Priya Sharma",
                "rollNumber": "CS001",
                "email": "priya@example.com",
                "plan": "Monthly",
                "walletBalance": 2500.0,
                "roomNo": "A-101",
                "batch": "2024",
                "year": "1st Year",
                "paymentStatus": "Paid",
                "attendanceHistory": [],
                "transactions": [{"date": "2024-01-01", "description": "Monthly Subscription", "amount": -3000.0}]
            },
            {
                "id": str(uuid.uuid4()),
                "name": "Rohan Gupta",
                "rollNumber": "CS002",
                "email": "rohan@example.com",
                "plan": "Per-Meal",
                "walletBalance": 1500.0,
                "roomNo": "A-102",
                "batch": "2024",
                "year": "1st Year",
                "paymentStatus": "Paid",
                "attendanceHistory": [],
                "transactions": [{"date": "2024-01-01", "description": "Wallet Top-up", "amount": 2000.0}]
            },
            {
                "id": str(uuid.uuid4()),
                "name": "Anjali Mehta",
                "rollNumber": "CS003",
                "email": "anjali@example.com",
                "plan": "Monthly",
                "walletBalance": -500.0,
                "roomNo": "B-201",
                "batch": "2023",
                "year": "2nd Year",
                "paymentStatus": "Unpaid",
                "attendanceHistory": [],
                "transactions": [{"date": "2024-01-01", "description": "Monthly Subscription", "amount": -3000.0}]
            },
            {
                "id": str(uuid.uuid4()),
                "name": "Vikram Singh",
                "rollNumber": "CS004",
                "email": "vikram@example.com",
                "plan": "Monthly",
                "walletBalance": 3000.0,
                "roomNo": "B-202",
                "batch": "2023",
                "year": "2nd Year",
                "paymentStatus": "Paid",
                "attendanceHistory": [],
                "transactions": [{"date": "2024-01-01", "description": "Wallet Top-up", "amount": 5000.0}]
            },
            {
                "id": str(uuid.uuid4()),
                "name": "Neha Patel",
                "rollNumber": "CS005",
                "email": "neha@example.com",
                "plan": "Per-Meal",
                "walletBalance": 800.0,
                "roomNo": "C-101",
                "batch": "2022",
                "year": "3rd Year",
                "paymentStatus": "Paid",
                "attendanceHistory": [],
                "transactions": [{"date": "2024-01-01", "description": "Wallet Top-up", "amount": 1000.0}]
            },
            {
                "id": str(uuid.uuid4()),
                "name": "Arjun Reddy",
                "rollNumber": "CS006",
                "email": "arjun@example.com",
                "plan": "Monthly",
                "walletBalance": -1200.0,
                "roomNo": "C-102",
                "batch": "2022",
                "year": "3rd Year",
                "paymentStatus": "Unpaid",
                "attendanceHistory": [],
                "transactions": [{"date": "2024-01-01", "description": "Monthly Subscription", "amount": -3000.0}]
            },
            {
                "id": str(uuid.uuid4()),
                "name": "Kavya Iyer",
                "rollNumber": "CS007",
                "email": "kavya@example.com",
                "plan": "Monthly",
                "walletBalance": 4500.0,
                "roomNo": "D-101",
                "batch": "2021",
                "year": "4th Year",
                "paymentStatus": "Paid",
                "attendanceHistory": [],
                "transactions": [{"date": "2024-01-01", "description": "Wallet Top-up", "amount": 5000.0}]
            },
            {
                "id": str(uuid.uuid4()),
                "name": "Rahul Verma",
                "rollNumber": "CS008",
                "email": "rahul@example.com",
                "plan": "Per-Meal",
                "walletBalance": 2200.0,
                "roomNo": "D-102",
                "batch": "2021",
                "year": "4th Year",
                "paymentStatus": "Paid",
                "attendanceHistory": [],
                "transactions": [{"date": "2024-01-01", "description": "Wallet Top-up", "amount": 3000.0}]
            },
            {
                "id": str(uuid.uuid4()),
                "name": "Sneha Nair",
                "rollNumber": "CS009",
                "email": "sneha@example.com",
                "plan": "Monthly",
                "walletBalance": 1800.0,
                "roomNo": "E-101",
                "batch": "2024",
                "year": "1st Year",
                "paymentStatus": "Paid",
                "attendanceHistory": [],
                "transactions": [{"date": "2024-01-01", "description": "Wallet Top-up", "amount": 2000.0}]
            },
            {
                "id": str(uuid.uuid4()),
                "name": "Aditya Kumar",
                "rollNumber": "CS010",
                "email": "aditya@example.com",
                "plan": "Per-Meal",
                "walletBalance": -300.0,
                "roomNo": "E-102",
                "batch": "2023",
                "year": "2nd Year",
                "paymentStatus": "Unpaid",
                "attendanceHistory": [],
                "transactions": [{"date": "2024-01-01", "description": "Meal", "amount": -500.0}]
            },
            {
                "id": str(uuid.uuid4()),
                "name": "Divya Chopra",
                "rollNumber": "CS011",
                "email": "divya@example.com",
                "plan": "Monthly",
                "walletBalance": 3200.0,
                "roomNo": "F-101",
                "batch": "2022",
                "year": "3rd Year",
                "paymentStatus": "Paid",
                "attendanceHistory": [],
                "transactions": [{"date": "2024-01-01", "description": "Wallet Top-up", "amount": 4000.0}]
            },
            {
                "id": str(uuid.uuid4()),
                "name": "Karthik Krishnan",
                "rollNumber": "CS012",
                "email": "karthik@example.com",
                "plan": "Monthly",
                "walletBalance": 2700.0,
                "roomNo": "F-102",
                "batch": "2021",
                "year": "4th Year",
                "paymentStatus": "Paid",
                "attendanceHistory": [],
                "transactions": [{"date": "2024-01-01", "description": "Monthly Subscription", "amount": -3000.0}]
            }
        ]
        await db.students.insert_many(sample_students)
    
    # Initialize feedback
    if await db.feedback.count_documents({}) == 0:
        sample_feedback = [
            {
                "id": str(uuid.uuid4()),
                "studentId": "dummy",
                "studentName": "Priya Sharma",
                "meal": "Lunch",
                "rating": 5,
                "comment": "The dal was a bit too spicy today, but overall good.",
                "date": "2024-10-20"
            },
            {
                "id": str(uuid.uuid4()),
                "studentId": "dummy",
                "studentName": "Rohan Gupta",
                "meal": "Lunch",
                "rating": 5,
                "comment": "Excellent lunch! Loved the paneer dish.",
                "date": "2024-10-21"
            },
            {
                "id": str(uuid.uuid4()),
                "studentId": "dummy",
                "studentName": "Anjali Mehta",
                "meal": "Dinner",
                "rating": 5,
                "comment": "The salad options could be better. It's always the same.",
                "date": "2024-10-22"
            },
            {
                "id": str(uuid.uuid4()),
                "studentId": "dummy",
                "studentName": "Vikram Singh",
                "meal": "Breakfast",
                "rating": 5,
                "comment": "Great breakfast! The poha was perfect.",
                "date": "2024-10-23"
            }
        ]
        await db.feedback.insert_many(sample_feedback)
    
    # Initialize notices
    if await db.notices.count_documents({}) == 0:
        sample_notices = [
            {
                "id": str(uuid.uuid4()),
                "title": "Menu Change on Friday",
                "content": "Special lunch menu for the upcoming festival. Please check the notice board for details.",
                "priority": "Info",
                "date": "2023-10-28"
            },
            {
                "id": str(uuid.uuid4()),
                "title": "Mess Closed for Maintenance",
                "content": "The mess will be closed for quarterly pest control and deep cleaning this Saturday from 9 AM to 5 PM.",
                "priority": "Urgent",
                "date": "2023-10-24"
            },
            {
                "id": str(uuid.uuid4()),
                "title": "Feedback System Update",
                "content": "We have updated our feedback portal. You can now attach images to your feedback submissions.",
                "priority": "Info",
                "date": "2023-10-20"
            }
        ]
        await db.notices.insert_many(sample_notices)
