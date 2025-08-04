// /api/students/[id].js
import { db } from '../../../lib/db';

export default async function handler(req, res) {
  const { id } = req.query;
  
  if (req.method === 'GET') {
    try {
      // Get student with their hobbies joined (only non-deleted students)
      const [rows] = await db.query(`
        SELECT 
          s.*,
          GROUP_CONCAT(h.hobby_name) as hobbies
        FROM students s 
        LEFT JOIN hobbies h ON s.id = h.student_id 
        WHERE s.id = ? AND (s.is_deleted = 0 OR s.is_deleted IS NULL)
        GROUP BY s.id, s.name, s.email, s.age, s.phone, s.gender, s.country, s.state, s.city
      `, [id]);
      
      if (rows.length === 0) {
        return res.status(404).json({ message: 'Student not found' });
      }
      
      const student = rows[0];
      
      // Ensure hobbies is always a string or null, never undefined
      student.hobbies = student.hobbies || '';
      
      return res.status(200).json(student);
    } catch (error) {
      return res.status(500).json({ message: 'Database query error', error: error.message });
    }
  } else if (req.method === 'PUT') {
    // Update student logic
    try {
      const { name, email, age, phone, gender, hobbies, country, state, city } = req.body;
      
      // Start transaction
      await db.query('START TRANSACTION');
      
      try {
        // Update student basic info
        await db.query(`
          UPDATE students 
          SET name = ?, email = ?, age = ?, phone = ?, gender = ?, country = ?, state = ?, city = ?
          WHERE id = ? AND (is_deleted = 0 OR is_deleted IS NULL)
        `, [name, email, age, phone, gender, country, state, city, id]);
        
        // Delete existing hobbies for this student
        await db.query('DELETE FROM hobbies WHERE student_id = ?', [id]);
        
        // Insert new hobbies if they exist
        if (hobbies && hobbies.length > 0) {
          const hobbiesArray = Array.isArray(hobbies) 
            ? hobbies 
            : hobbies.split(',').map(h => h.trim()).filter(Boolean);
          
          for (const hobby of hobbiesArray) {
            if (hobby.trim()) {
              await db.query('INSERT INTO hobbies (student_id, hobby_name) VALUES (?, ?)', [id, hobby.trim()]);
            }
          }
        }
        
        await db.query('COMMIT');
        return res.status(200).json({ message: 'Student updated successfully' });
        
      } catch (error) {
        await db.query('ROLLBACK');
        throw error;
      }
      
    } catch (error) {
      return res.status(500).json({ message: 'Update error', error: error.message });
    }
  } else if (req.method === 'DELETE') {
    // Soft delete student (set is_deleted = 1)
    try {
      await db.query('UPDATE students SET is_deleted = 1 WHERE id = ?', [id]);
      return res.status(200).json({ message: 'Student deleted successfully' });
    } catch (error) {
      return res.status(500).json({ message: 'Delete error', error: error.message });
    }
  } else {
    res.setHeader('Allow', ['GET', 'PUT', 'DELETE']);
    return res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}