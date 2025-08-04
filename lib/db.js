import mysql from 'mysql2/promise';

export const db = mysql.createPool({
  host: 'localhost',
  user: 'root',        // Change if your MySQL user differs
  password: '',        // Set your MySQL password here if any
  database: 'student_details',
});
