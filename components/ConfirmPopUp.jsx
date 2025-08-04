// components/ConfirmPopup.jsx
import { useEffect } from 'react';
import styles from '../styles/confirmpopup.module.css';

export default function ConfirmPopup({ show, onConfirm, onCancel, message = 'Are you sure?' }) {
  // Prevent body scroll when popup is open
  useEffect(() => {
    if (show) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [show]);

  // Handle escape key
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape' && show) {
        onCancel();
      }
    };

    if (show) {
      document.addEventListener('keydown', handleEscape);
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
    };
  }, [show, onCancel]);

  if (!show) return null;

  return (
    <div className={styles.popupOverlay} onClick={onCancel}>
      <div className={styles.popupContainer} onClick={(e) => e.stopPropagation()}>
        <button className={styles.closeBtn} onClick={onCancel}>
          ×
        </button>
        
        <h3 className={styles.popupTitle}>Confirm Delete</h3>
        
        <p className={styles.popupMessage}>{message}</p>
        
        <div className={styles.popupActions}>
          <button
            className={`${styles.popupBtn} ${styles.btnCancel}`}
            onClick={onCancel}
          >
            Cancel
          </button>
          <button
            className={`${styles.popupBtn} ${styles.btnConfirm}`}
            onClick={onConfirm}
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}