// src/admin/StudentProfile.jsx
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

export default function StudentProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [student, setStudent] = useState(null);

  useEffect(() => {
    fetch(`http://localhost:8000/admin/students/${id}`)
      .then((res) => res.json())
      .then((data) => setStudent(data))
      .catch(() => setStudent(null));
  }, [id]);

  if (!student) return <p>Loading...</p>;

  return (
    <div style={{ maxWidth: 700, margin: "24px auto", padding: 20, background: "#fff", borderRadius: 8 }}>
      <h2>{student.name}</h2>
      <p><b>Email:</b> {student.email}</p>
      <p><b>DOB:</b> {student.dob}</p>
      <p><b>Roll Number:</b> {student.student?.roll_number}</p>
      <p><b>Department:</b> {student.student?.department}</p>

      <button
        style={{ marginTop: "1rem", padding: "0.5rem 1rem" }}
        onClick={() => navigate(-1)}
      >
        Back
      </button>
    </div>
  );
}
