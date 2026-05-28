import React from "react";
import { Link } from "react-router-dom";
import "./Button.css";

const Button = ({
  children,
  variant = "primary",
  size = "medium",
  to, // se existir, o botão transforma-se num link de navegação
  className = "",
  icon,
  ...props
}) => {
  const buttonClasses = `custom-btn btn-${variant} btn-${size} ${className}`;

  const innerContent = (
    <>
      {icon && (
        <span className="material-symbols-outlined btn-icon">{icon}</span>
      )}
      {children}
    </>
  );

  if (to) {
    return (
      <Link to={to} className={buttonClasses} {...props}>
        {innerContent}
      </Link>
    );
  }

  return (
    <button className={buttonClasses} {...props}>
      {innerContent}
    </button>
  );
};

export default Button;
