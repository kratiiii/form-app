import React, { useEffect, useState } from 'react';
import styles from '../styles/home.module.css';
import Link from 'next/link';
import ConfirmPopup from '../components/ConfirmPopUp.jsx';

export default function Home() {
  const [students, setStudents] = useState([]);

  // State to track popup visibility and student to delete
  const [showDeletePopup, setShowDeletePopup] = useState(false);
  const [studentToDelete, setStudentToDelete] = useState(null);

  useEffect(() => {
    fetch('/api/students')
      .then(res => res.json())
      .then(setStudents);
  }, []);

  // Request delete confirmation popup
  const requestDeleteStudent = (student) => {
    setStudentToDelete(student);
    setShowDeletePopup(true);
  };

  // Confirmed delete
  const confirmDeleteStudent = async () => {
    if (!studentToDelete) return;

    try {
      const response = await fetch(`/api/students/${studentToDelete.id}`, { method: 'DELETE' });

      if (response.ok) {
        setStudents(students.filter(s => s.id !== studentToDelete.id));
      } else {
        console.error('Failed to delete student');
      }
    } catch (error) {
      console.error('Error deleting student:', error);
    }

    setShowDeletePopup(false);
    setStudentToDelete(null);
  };

  // Cancel delete popup
  const cancelDelete = () => {
    setShowDeletePopup(false);
    setStudentToDelete(null);
  };


  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Student Entries</h1>

      <Link href="/add">
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <button className={styles.btn}>Add New Student</button>
        </div>
      </Link>

      <table className={styles.table}>
        <thead className={styles.thead}>
          <tr>
            <th className={styles.th}>Name</th>
            <th className={styles.th}>Email</th>
            <th className={styles.th}>Age</th>
            <th className={styles.th}>Phone</th>
            <th className={styles.th}>Gender</th>
            <th className={styles.th}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {students.map((student, idx) => (
            <tr
              key={student.id}
              className={`${idx % 2 === 1 ? styles.stripedRow : ''} ${styles.hoverRow}`}
            >
              <td className={styles.td}>{student.name}</td>
              <td className={styles.td}>{student.email}</td>
              <td className={styles.td}>{student.age}</td>
              <td className={styles.td}>{student.phone}</td>
              <td className={styles.td}>{student.gender}</td>
              <td className={styles.td}>
                <Link href={`/edit/${student.id}`}>
                  <button className={styles.btn}>Edit</button>
                </Link>
                <button
                  onClick={() => requestDeleteStudent(student)}
                  className={styles.btn}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* ConfirmPopup rendered conditionally */}
      <ConfirmPopup
        show={showDeletePopup}
        message={`Are you sure you want to delete "${studentToDelete?.name || 'this student'}"?`}
        onConfirm={confirmDeleteStudent}
        onCancel={cancelDelete}
      />
    </div>
  );
}
