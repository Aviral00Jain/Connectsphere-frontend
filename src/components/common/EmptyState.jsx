import './EmptyState.css';

export default function EmptyState({ icon: Icon, title, message, action }) {
  return (
    <div className="empty-state animate-fade-in-up">
      {Icon && (
        <div className="empty-state-icon">
          <Icon size={48} />
        </div>
      )}
      <h3>{title}</h3>
      {message && <p>{message}</p>}
      {action && <div className="empty-state-action">{action}</div>}
    </div>
  );
}
