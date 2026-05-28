import React from "react";
import "./FormElements.css";

const Input = ({ label, id, error, className = "", ...props }) => {
  return (
    <div className={`custom-form-group ${className}`}>
      {/* renderiza a label apenas se ela for passada como propriedade */}
      {label && <label htmlFor={id}>{label}</label>}

      <input
        id={id}
        className={`custom-input ${error ? "input-error" : ""}`}
        {...props}
      />

      {/* mensagem de erro */}
      {error && <span className="error-message">{error}</span>}
    </div>
  );
};

export default Input;
