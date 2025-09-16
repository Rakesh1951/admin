from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app import models, schemas
from ..database import SessionLocal

router = APIRouter(prefix="/admin/students", tags=["admin-students"])


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# -------------------------------
# List all students
# -------------------------------
@router.get("/", response_model=List[schemas.UserOut])
def list_students(db: Session = Depends(get_db)):
    return db.query(models.User).filter(models.User.role == "student").all()


# -------------------------------
# Create student
# -------------------------------
@router.post("/", response_model=schemas.UserOut, status_code=status.HTTP_201_CREATED)
def create_student(payload: schemas.UserCreate, db: Session = Depends(get_db)):
    if payload.role and payload.role != "student":
        raise HTTPException(status_code=400, detail="Role must be student")

    if not payload.roll_number or not payload.department:
        raise HTTPException(status_code=400, detail="Missing student information")

    # check email uniqueness
    existing = db.query(models.User).filter(models.User.email == payload.email).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")

    # create user
    user = models.User(
        name=payload.name,
        dob=payload.dob,
        email=payload.email,
        password=payload.password,
        role="student",
        is_admin=False,
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    # create student profile
    student = models.Student(
        user_id=user.id,
        roll_number=payload.roll_number,
        department=payload.department,
    )
    db.add(student)
    db.commit()
    db.refresh(student)

    return user


# -------------------------------
# Get single student
# -------------------------------
@router.get("/{student_id}", response_model=schemas.UserOut)
def get_student(student_id: int, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(
        models.User.id == student_id,
        models.User.role == "student"
    ).first()
    if not user:
        raise HTTPException(status_code=404, detail="Student not found")
    return user


# -------------------------------
# Update student
# -------------------------------
@router.put("/{student_id}", response_model=schemas.UserOut)
def update_student(student_id: int, payload: schemas.UserUpdate, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(
        models.User.id == student_id,
        models.User.role == "student"
    ).first()
    if not user:
        raise HTTPException(status_code=404, detail="Student not found")

    # update user fields
    if payload.name is not None:
        user.name = payload.name
    if payload.email is not None:
        # check email conflict
        existing = db.query(models.User).filter(
            models.User.email == payload.email,
            models.User.id != student_id
        ).first()
        if existing:
            raise HTTPException(status_code=400, detail="Email already registered")
        user.email = payload.email
    if payload.dob is not None:
        user.dob = payload.dob
    db.commit()
    db.refresh(user)

    # update student table
    student = db.query(models.Student).filter(models.Student.user_id == student_id).first()
    if student:
        if payload.roll_number is not None:
            student.roll_number = payload.roll_number
        if payload.department is not None:
            student.department = payload.department
        db.commit()
        db.refresh(student)

    return user


# -------------------------------
# Delete student
# -------------------------------
@router.delete("/{student_id}", status_code=status.HTTP_200_OK)
def delete_student(student_id: int, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(
        models.User.id == student_id,
        models.User.role == "student"
    ).first()
    if not user:
        raise HTTPException(status_code=404, detail="Student not found")

    # delete student row
    student = db.query(models.Student).filter(models.Student.user_id == student_id).first()
    if student:
        db.delete(student)
        db.commit()

    db.delete(user)
    db.commit()
    return {"detail": "Student deleted successfully"}
