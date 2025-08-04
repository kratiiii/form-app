import styles from '../styles/form.module.css';
import { useState } from 'react';
import { useRouter } from 'next/router';

// Simple demo data for select; expand as needed
const countryStateCity = {
  India: {
    states: {
      "Uttar Pradesh": ["Lucknow", "Noida", "Varanasi"],
      "Maharashtra": ["Mumbai", "Pune", "Nagpur"]
    }
  },
  USA: {
    states: {
      "California": ["San Francisco", "Los Angeles"],
      "Texas": ["Dallas", "Austin"]
    }
  }
};

const hobbyList = [
  "Reading", "Gaming", "Music", "Traveling", "Sports", "Painting"
];

export default function AddStudent() {
  const router = useRouter();

  // Form state
  const [formData, setFormData] = useState({
    name: '', email: '', age: '', phone: '',
    gender: '',
    hobbies: [],
    country: '',
    state: '',
    city: ''
  });

  // Validation errors state
  const [errors, setErrors] = useState({
    name: '',
    email: '',
    age: '',
    phone: ''
  });

  // Track if user has attempted to submit form
  const [submitAttempted, setSubmitAttempted] = useState(false);

  // Track which fields have been touched (user has interacted with them)
  const [touchedFields, setTouchedFields] = useState({
    name: false,
    email: false,
    age: false,
    phone: false
  });

  // State for dependent selects
  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);

  // Validation functions
  const validateName = (name) => {
    if (!name.trim()) {
      return 'This field is required';
    }
    return '';
  };

  const validateEmail = (email) => {
    if (!email) {
      return 'This field is required';
    }
    
    if (!email.includes('@')) {
      return 'Email must contain @ symbol';
    }
    
    const emailParts = email.split('@');
    if (emailParts.length !== 2) {
      return 'Invalid email format';
    }
    
    const [localPart, domainPart] = emailParts;
    
    if (!localPart || !domainPart) {
      return 'Invalid email format';
    }
    
    if (!domainPart.includes('.')) {
      return 'Email domain must contain a dot';
    }
    
    const domainParts = domainPart.split('.');
    if (domainParts.some(part => !part)) {
      return 'Invalid email domain';
    }
    
    const validEmailRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!validEmailRegex.test(email)) {
      return 'Invalid email format';
    }
    
    return '';
  };

  const validateAge = (age) => {
    if (!age) {
      return 'This field is required';
    }
    
    const ageNum = parseInt(age);
    
    if (isNaN(ageNum)) {
      return 'Age must be a number';
    }
    
    if (ageNum < 1) {
      return 'Age must be greater than 0';
    }
    
    if (ageNum > 150) {
      return 'Age must be less than 150';
    }
    
    if (age.includes('.')) {
      return 'Age must be a whole number';
    }
    
    return '';
  };

  const validatePhone = (phone) => {
    if (!phone) {
      return 'This field is required';
    }
    
    const phoneDigits = phone.replace(/\D/g, '');
    
    if (phoneDigits.length < 10) {
      return 'Phone number must be at least 10 digits';
    }
    
    if (phoneDigits.length > 15) {
      return 'Phone number must be less than 15 digits';
    }
    
    const validPhoneRegex = /^[\d\s\-\(\)\+]+$/;
    if (!validPhoneRegex.test(phone)) {
      return 'Phone number contains invalid characters';
    }
    
    return '';
  };

  // Validate all fields before submission
  const validateForm = () => {
    const newErrors = {
      name: validateName(formData.name),
      email: validateEmail(formData.email),
      age: validateAge(formData.age),
      phone: validatePhone(formData.phone)
    };
    
    setErrors(newErrors);
    
    return !Object.values(newErrors).some(error => error !== '');
  };

  // Handle field blur (when user leaves the field)
  const handleBlur = (e) => {
    const { name } = e.target;
    
    // Mark field as touched
    if (['name', 'email', 'age', 'phone'].includes(name)) {
      setTouchedFields(prev => ({ ...prev, [name]: true }));
      
      // Validate the field and show error
      let error = '';
      if (name === 'name') error = validateName(formData[name]);
      else if (name === 'email') error = validateEmail(formData[name]);
      else if (name === 'age') error = validateAge(formData[name]);
      else if (name === 'phone') error = validatePhone(formData[name]);
      
      setErrors(prev => ({ ...prev, [name]: error }));
    }
  };

  // Updated handleChange function with validation and real-time error clearing
  const handleChange = (e) => {
    const { name, value } = e.target;
    
    setFormData(prev => ({ ...prev, [name]: value }));

    // Handle country/state/city logic
    if (name === "country") {
      const countryObj = countryStateCity[value];
      const statesArr = countryObj ? Object.keys(countryObj.states) : [];
      setStates(statesArr);
      setFormData(prev => ({ ...prev, state: '', city: '', country: value }));
      setCities([]);
    }
    if (name === "state" && formData.country) {
      const citiesArr = (countryStateCity[formData.country]?.states[value]) || [];
      setCities(citiesArr);
      setFormData(prev => ({ ...prev, state: value, city: '' }));
    }

    // Validate and show/clear error if field has been touched or submit attempted
    if (submitAttempted || touchedFields[name]) {
      let error = '';
      if (name === 'name') error = validateName(value);
      else if (name === 'email') error = validateEmail(value);
      else if (name === 'age') error = validateAge(value);
      else if (name === 'phone') error = validatePhone(value);

      if (['name', 'email', 'age', 'phone'].includes(name)) {
        setErrors(prev => ({ ...prev, [name]: error }));
      }
    }
  };

  const handleGender = e =>
    setFormData(prev => ({ ...prev, gender: e.target.value }));

  const handleHobby = e => {
    const { value, checked } = e.target;
    setFormData(prev => {
      let hobbies = prev.hobbies || [];
      if (checked) {
        hobbies = [...hobbies, value];
      } else {
        hobbies = hobbies.filter(h => h !== value);
      }
      return { ...prev, hobbies };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitAttempted(true); // Mark submit attempt
    
    // Mark all required fields as touched
    setTouchedFields({
      name: true,
      email: true,
      age: true,
      phone: true
    });

    if (!validateForm()) {
      return; // Stop submission if form is invalid
    }

    try {
      const response = await fetch('/api/students', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, hobbies: formData.hobbies.join(', ') }) // join for backend
      });
      
      if (response.ok) {
        router.push('/');
      } else {
        console.error('Failed to submit form');
      }
    } catch (error) {
      console.error('Error submitting form:', error);
    }
  };

  // Helper function to determine if error should be shown
  const shouldShowError = (fieldName) => {
    return (touchedFields[fieldName] || submitAttempted) && errors[fieldName];
  };

  return (
    <form className={styles.formContainer} onSubmit={handleSubmit}>
      <h2 className={styles.legend} style={{ textAlign: "center", marginBottom: "17px" }}>Sign Up</h2>

      <div className={styles.formGroup}>
        <label className={styles.label}>Name: <span style={{color: 'red'}}>*</span></label>
        <input
          className={`${styles.input} ${shouldShowError('name') ? styles.inputError : ''}`}
          name="name"
          value={formData.name}
          onChange={handleChange}
          onBlur={handleBlur}
          placeholder="Enter your full name"
        />
        {shouldShowError('name') && <span className={styles.errorText}>{errors.name}</span>}
      </div>

      <div className={styles.formGroup}>
        <label className={styles.label}>Email: <span style={{color: 'red'}}>*</span></label>
        <input
          className={`${styles.input} ${shouldShowError('email') ? styles.inputError : ''}`}
          type="text"
          name="email"
          value={formData.email}
          onChange={handleChange}
          onBlur={handleBlur}
          placeholder="example@domain.com"
        />
        {shouldShowError('email') && <span className={styles.errorText}>{errors.email}</span>}
      </div>

      <div className={styles.formGroup}>
        <label className={styles.label}>Age: <span style={{color: 'red'}}>*</span></label>
        <input
          className={`${styles.input} ${shouldShowError('age') ? styles.inputError : ''}`}
          type="text"
          name="age"
          value={formData.age}
          onChange={handleChange}
          onBlur={handleBlur}
          placeholder="Enter your age"
        />
        {shouldShowError('age') && <span className={styles.errorText}>{errors.age}</span>}
      </div>

      <div className={styles.formGroup}>
        <label className={styles.label}>Phone: <span style={{color: 'red'}}>*</span></label>
        <input
          className={`${styles.input} ${shouldShowError('phone') ? styles.inputError : ''}`}
          name="phone"
          value={formData.phone}
          onChange={handleChange}
          onBlur={handleBlur}
          placeholder="Enter your phone"
        />
        {shouldShowError('phone') && <span className={styles.errorText}>{errors.phone}</span>}
      </div>

      <div className={styles.formGroup}>
        <label className={styles.label}>Gender:</label>
        <label className={styles.radioLabel}>
          <input
            type="radio"
            value="Male"
            checked={formData.gender === "Male"}
            onChange={handleGender}
            name="gender"
          /> Male
        </label>
        <label className={styles.radioLabel}>
          <input
            type="radio"
            value="Female"
            checked={formData.gender === "Female"}
            onChange={handleGender}
            name="gender"
          /> Female
        </label>
        <label className={styles.radioLabel}>
          <input
            type="radio"
            value="Others"
            checked={formData.gender === "Others"}
            onChange={handleGender}
            name="gender"
          /> Others
        </label>
      </div>

      <div className={styles.formGroup}>
        <label className={styles.label}>Hobbies:</label>
        <div className={styles.hobbyRow}>
          {hobbyList.map(hobby => (
            <label key={hobby} className={styles.checkLabel}>
              <input
                type="checkbox"
                value={hobby}
                checked={formData.hobbies.includes(hobby)}
                onChange={handleHobby}
              />
              {hobby}
            </label>
          ))}
        </div>
      </div>

      <div className={styles.formGroup}>
        <label className={styles.label}>Country:</label>
        <select
          className={styles.select}
          name="country"
          value={formData.country}
          onChange={handleChange}
          required
          placeholder="Select your country"
        >
          <option value="">--Select Country--</option>
          {Object.keys(countryStateCity).map(country => (
            <option key={country} value={country}>{country}</option>
          ))}
        </select>
      </div>

      <div className={styles.formGroup}>
        <label className={styles.label}>State:</label>
        <select
          className={styles.select}
          name="state"
          value={formData.state}
          onChange={handleChange}
          required
          disabled={!states.length}
          placeholder="Select your state"
        >
          <option value="">--Select State--</option>
          {states.map(state => (
            <option key={state} value={state}>{state}</option>
          ))}
        </select>
      </div>

      <div className={styles.formGroup}>
        <label className={styles.label}>City:</label>
        <select
          className={styles.select}
          name="city"
          value={formData.city}
          onChange={handleChange}
          required
          disabled={!cities.length}
          placeholder="Select your city"
        >
          <option value="">--Select City--</option>
          {cities.map(city => (
            <option key={city} value={city}>{city}</option>
          ))}
        </select>
      </div>

      <div className={styles.btnRow}>
        <button type="submit" className={`${styles.btn} ${styles.btnSave}`}>Save</button>
        <button type="button" className={`${styles.btn} ${styles.btnCancel}`} onClick={() => router.push('/')}>Cancel</button>
      </div>
    </form>
  );
}