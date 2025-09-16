// src/admin/Students.jsx
import { useEffect, useState } from "react";
import StudentForm from "./StudentForm";
import { useNavigate } from "react-router-dom";
import "./Students.css";

export default function Students() {
  const [students, setStudents] = useState([]);
  const [editing, setEditing] = useState(null);
  const navigate = useNavigate();

  const loadStudents = () => {
    fetch("http://localhost:8000/admin/students/")
      .then((res) => res.json())
      .then((data) => setStudents(data))
      .catch((err) => console.error("Failed to load students", err));
  };

  useEffect(() => {
    loadStudents();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete student?")) return;
    await fetch(`http://localhost:8000/admin/students/${id}`, { method: "DELETE" });
    loadStudents();
  };

  return (
    <div className="students-page">
      <h1 className="students-title">Students</h1>

      <h2>{editing ? "Update Student" : "Add New Student"}</h2>
      <StudentForm
        onSuccess={() => {
          setEditing(null);
          loadStudents();
        }}
        student={editing}
      />

      <div className="students-grid">
        {students.map((s) => (
          <div key={s.id} className="student-card">
            <h3>{s.name}</h3>
            <p>Roll: {s.student?.roll_number}</p>
            <p>Course: {s.student?.department}</p>

            <button
              className="student-btn"
              onClick={() => navigate(`${s.id}`)} // ✅ relative path
            >
              View Profile
            </button>
            <button
              className="student-btn"
              style={{ background: "orange", marginTop: "10px" }}
              onClick={() => setEditing(s)}
            >
              Edit
            </button>
            <button
              className="student-btn"
              style={{ background: "red", marginTop: "10px" }}
              onClick={() => handleDelete(s.id)}
            >
              Delete
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
