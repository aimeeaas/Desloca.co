import React from "react";
import "./FormElements.css";

const Select = ({ label, id, error, children, className = "", ...props }) => {
  return (
    <div className={`custom-form-group ${className}`}>
      {label && <label htmlFor={id}>{label}</label>}

      <select
        id={id}
        className={`custom-select ${error ? "input-error" : ""}`}
        {...props}
      >
        {children}
      </select>

      {error && <span className="error-message">{error}</span>}
    </div>
  );
};

export default Select;
