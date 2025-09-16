// src/admin/StudentForm.jsx
import { useState, useEffect } from "react";

export default function StudentForm({ student, onSuccess }) {
  const [form, setForm] = useState({
    name: "",
    dob: "",
    email: "",
    roll_number: "",
    department: "",
    role: "student",
  });

  // Pre-fill when editing
  useEffect(() => {
    if (student) {
      setForm({
        name: student.name || "",
        dob: student.dob || "",
        email: student.email || "",
        roll_number: student.student?.roll_number || "",
        department: student.student?.department || "",
        role: "student",
      });
    } else {
      // reset form when switching back to "Add"
      setForm({
        name: "",
        dob: "",
        email: "",
        roll_number: "",
        department: "",
        role: "student",
      });
    }
  }, [student]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const url = student
        ? `http://localhost:8000/admin/students/${student.id}`
        : "http://localhost:8000/admin/students/";
      const method = student ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.detail || "Failed to save student");
      }

      alert(student ? "Student updated successfully!" : "Student added successfully!");
      onSuccess();
    } catch (err) {
      alert("Error: " + err.message);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="student-form">
      <input
        type="text"
        name="name"
        placeholder="Name"
        value={form.name}
        onChange={handleChange}
        required
      />
      <input
        type="date"
        name="dob"
        value={form.dob}
        onChange={handleChange}
      />
      <input
        type="email"
        name="email"
        placeholder="Email"
        value={form.email}
        onChange={handleChange}
        required
      />
      <input
        type="text"
        name="roll_number"
        placeholder="Roll Number"
        value={form.roll_number}
        onChange={handleChange}
        required
      />
      <input
        type="text"
        name="department"
        placeholder="Department"
        value={form.department}
        onChange={handleChange}
        required
      />

      <button type="submit">
        {student ? "Update Student" : "Add Student"}
      </button>
    </form>
  );
}
