from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import date

# ----------------------
# Base User Schema
# ----------------------
class UserBase(BaseModel):
    name: str
    dob: Optional[date]
    email: EmailStr


# ----------------------
# Student Schema
# ----------------------
class StudentOut(BaseModel):
    id: int
    roll_number: str
    department: str

    class Config:
        orm_mode = True


# ----------------------
# User Schemas
# ----------------------
class UserCreate(UserBase):
    password: str
    role: Optional[str] = "student"   # student / teacher / admin
    is_admin: Optional[bool] = False
    passkey: Optional[str] = None

    # student-specific
    roll_number: Optional[str] = None
    department: Optional[str] = None

    # teacher-specific
    employee_id: Optional[str] = None
    specialization: Optional[str] = None


class UserUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[EmailStr] = None
    dob: Optional[date] = None
    roll_number: Optional[str] = None
    department: Optional[str] = None


class UserOut(UserBase):
    id: int
    role: str
    is_admin: bool
    student: Optional[StudentOut] = None  # ✅ nested student info

    class Config:
        orm_mode = True



class SignInPayload(BaseModel):
    email: EmailStr
    password: str
