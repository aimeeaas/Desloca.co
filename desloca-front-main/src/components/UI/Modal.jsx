import React, { useEffect } from "react";
import "./Modal.css";

const Modal = ({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  className = "",
}) => {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  // se o modal não estiver aberto, não renderiza nada
  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className={`modal-content custom-scrollbar ${className}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* cabeçalho do modal */}
        <div className="modal-header">
          <div className="modal-title-group">
            {title && <h2>{title}</h2>}
            {subtitle && <p className="modal-subtitle">{subtitle}</p>}
          </div>

          <button type="button" className="btn-fechar-modal" onClick={onClose}>
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        {children}
      </div>
    </div>
  );
};

export default Modal;
