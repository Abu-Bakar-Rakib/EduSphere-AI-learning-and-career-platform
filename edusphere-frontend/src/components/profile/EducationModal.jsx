import React from "react";
import EducationForm from "./EducationForm";
import "./Education.css";

const EducationModal = ({ data, education, onClose, onSave }) => {
  const initial = data || education || null;

  return (
    <div className="edu-modal-backdrop" onClick={onClose}>
      <div className="edu-modal" onClick={(e) => e.stopPropagation()}>
        <EducationForm
          initialData={initial}
          onSubmit={onSave}
          onCancel={onClose}
        />
      </div>
    </div>
  );
};

export default EducationModal;
