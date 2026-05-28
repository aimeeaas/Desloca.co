import React from "react";
import "./Badge.css";

const Badge = ({ status }) => {
  if (!status) return null;

  if (typeof status !== "string") {
    return <>{status}</>;
  }

  const statusNormalizado = status
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

  return <span className={`badge badge-${statusNormalizado}`}>{status}</span>;
};

export default Badge;
