import styles from '../../styles/form.module.css';
import { useRouter } from 'next/router';
import { useState, useEffect } from 'react';

export default function EditStudent() {
  const router = useRouter();
  const { id } = router.query;

  const [formData, setFormData] = useState({
    name: '', 
    email: '', 
    age: '', 
    phone: '', 
    gender: '', 
    hobbies: '', // Initialize as empty string
    country: '', 
    state: '', 
    city: ''
  });

  useEffect(() => {
    if (!id) return;
    fetch(`/api/students/${id}`)
      .then(res => res.json())
      .then(data => {
        // Safely handle hobbies data
        setFormData({
          ...data,
          hobbies: data.hobbies || '' // Ensure hobbies is never null/undefined
        });
      })
      .catch(error => {
        console.error('Error fetching student:', error);
      });
  }, [id]);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await fetch(`/api/students/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      router.push('/');
    } catch (error) {
      console.error('Error updating student:', error);
    }
  };

  // Safe function to get hobbies array
  const getHobbiesArray = () => {
    if (!formData.hobbies) return [];
    return formData.hobbies.split(',').map(hobby => hobby.trim()).filter(Boolean);
  };

  return (
    <form className={styles.formContainer} onSubmit={handleSubmit}>
      <h1 className={styles.title}>Edit Student</h1>

      <label>Name:</label>
      <input 
        className={styles.input} 
        name="name" 
        value={formData.name} 
        onChange={handleChange} 
        required 
      />

      <label>Email:</label>
      <input 
        className={styles.input} 
        name="email" 
        type="email" 
        value={formData.email} 
        onChange={handleChange} 
        required 
      />

      <label>Age:</label>
      <input 
        className={styles.input} 
        name="age" 
        type="number" 
        value={formData.age} 
        onChange={handleChange} 
        required 
      />

      <label>Phone:</label>
      <input 
        className={styles.input} 
        name="phone" 
        value={formData.phone} 
        onChange={handleChange} 
      />

      <label>Gender:</label>
      <div className={styles.radioGroup}>
        <label>
          <input 
            type="radio" 
            name="gender" 
            value="Male" 
            checked={formData.gender === 'Male'} 
            onChange={handleChange} 
          /> Male
        </label>
        <label>
          <input 
            type="radio" 
            name="gender" 
            value="Female" 
            checked={formData.gender === 'Female'} 
            onChange={handleChange} 
          /> Female
        </label>
        <label>
          <input 
            type="radio" 
            name="gender" 
            value="Other" 
            checked={formData.gender === 'Other'} 
            onChange={handleChange} 
          /> Other
        </label>
      </div>

      <label>Hobbies:</label>
      <div className={styles.checkboxGroup}>
        {['Gaming', 'Sports', 'Reading', 'Music'].map((hobby) => (
          <label key={hobby}>
            <input
              type="checkbox"
              name="hobbies"
              value={hobby}
              checked={getHobbiesArray().includes(hobby)}
              onChange={(e) => {
                const value = e.target.value;
                const selected = getHobbiesArray();
                const updated = e.target.checked
                  ? [...new Set([...selected, value])]
                  : selected.filter(h => h !== value);
                setFormData({ ...formData, hobbies: updated.join(',') });
              }}
            /> {hobby}
          </label>
        ))}
      </div>

      <label>Country:</label>
      <input 
        className={styles.input} 
        name="country" 
        value={formData.country} 
        onChange={handleChange} 
      />

      <label>State:</label>
      <input 
        className={styles.input} 
        name="state" 
        value={formData.state} 
        onChange={handleChange} 
      />

      <label>City:</label>
      <input 
        className={styles.input} 
        name="city" 
        value={formData.city} 
        onChange={handleChange} 
      />

      <div className={styles.buttonGroup}>
        <button className={styles.btn} type="submit">Save Changes</button>
        <button 
          className={styles.btn} 
          type="button" 
          onClick={() => router.push('/')}
        >
          Back to Home
        </button>
      </div>
    </form>
  );
}