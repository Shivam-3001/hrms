import styles from './Button.module.css';

export default function Button({ children, variant = 'primary', type = 'button', disabled, onClick, className = '' }) {
  return (
    <button
      type={type}
      className={`${styles.btn} ${styles[variant]} ${className}`}
      disabled={disabled}
      onClick={onClick}
    >
      {children}
    </button>
  );
}
