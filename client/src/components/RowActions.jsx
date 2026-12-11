import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPenToSquare, faTrashCan } from '@fortawesome/free-solid-svg-icons';
import './RowActions.css';

function RowActions({ onEdit, onDelete }) {
  return (
    <div className="row-actions">
      <button type="button" className="row-action-btn row-action-edit" onClick={onEdit}>
        <FontAwesomeIcon icon={faPenToSquare} aria-hidden="true" />
        Edit
      </button>
      <button type="button" className="row-action-btn row-action-delete" onClick={onDelete}>
        <FontAwesomeIcon icon={faTrashCan} aria-hidden="true" />
        Delete
      </button>
    </div>
  );
}

export default RowActions;
