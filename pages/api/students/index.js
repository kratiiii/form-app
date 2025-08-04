import { db } from '../../../lib/db';

export default async function handler(req, res) {
  if (req.method === 'GET') {
    try {
      // Get students with their hobbies joined (only non-deleted students)
      const [rows] = await db.query(`
        SELECT 
          s.*,
          GROUP_CONCAT(h.hobby_name) as hobbies
        FROM students s 
        LEFT JOIN hobbies h ON s.id = h.student_id 
        WHERE s.is_deleted = 0 OR s.is_deleted IS NULL
        GROUP BY s.id, s.name, s.email, s.age, s.phone, s.gender, s.country, s.state, s.city
        ORDER BY s.id DESC
      `);
      return res.status(200).json(rows);
    } catch (error) {
      return res.status(500).json({ message: 'Database query error', error: error.message });
    }
  } else if (req.method === 'POST') {
    try {
      const { name, email, age, phone, gender, hobbies, country, state, city } = req.body;
      
      // Start a transaction
      await db.query('START TRANSACTION');
      
      try {
        // Insert student without hobbies (set is_deleted = 0 by default)
        const studentQuery = 'INSERT INTO students (name, email, age, phone, gender, country, state, city, is_deleted) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0)';
        const [result] = await db.query(studentQuery, [name, email, age, phone, gender, country, state, city]);
        
        const studentId = result.insertId;
        
        // Insert hobbies if they exist
        if (hobbies && hobbies.length > 0) {
          // Handle hobbies as array or comma-separated string
          const hobbiesArray = Array.isArray(hobbies) ? hobbies : hobbies.split(',').map(h => h.trim());
          
          for (const hobby of hobbiesArray) {
            if (hobby.trim()) { // Only insert non-empty hobbies
              await db.query('INSERT INTO hobbies (student_id, hobby_name) VALUES (?, ?)', [studentId, hobby.trim()]);
            }
          }
        }
        
        // Commit the transaction
        await db.query('COMMIT');
        return res.status(201).json({ message: 'Student added successfully', studentId });
        
      } catch (error) {
        // Rollback on error
        await db.query('ROLLBACK');
        throw error;
      }
      
    } catch (error) {
      return res.status(500).json({ message: 'Insertion error', error: error.message });
    }
  } else {
    res.setHeader('Allow', ['GET', 'POST']);
    return res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}