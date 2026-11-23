import React from 'react';
import Button from './Button';

function Modal({
  title,
  text,
  close,
  confirm
}) {
  return <div className="modal-backdrop">
      <section className="modal">
        <h2>{title}</h2>
        <p>{text}</p>
        <div>
          <Button variant="secondary" onClick={close}>
            Cancel
          </Button>
          <Button variant="danger" onClick={confirm}>
            Delete
          </Button>
        </div>
      </section>
    </div>;
}

export default Modal;
