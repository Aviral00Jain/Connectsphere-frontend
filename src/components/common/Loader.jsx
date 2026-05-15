import './Loader.css';

export default function Loader({ size = 'md', text = '' }) {
  return (
    <div className={`loader-container loader-${size}`}>
      <div className="loader-spinner">
        <div className="loader-ring" />
        <div className="loader-ring" />
        <div className="loader-ring" />
      </div>
      {text && <p className="loader-text">{text}</p>}
    </div>
  );
}

export function SkeletonPost() {
  return (
    <div className="skeleton-post">
      <div className="skeleton-header">
        <div className="skeleton skeleton-avatar" />
        <div className="skeleton-meta">
          <div className="skeleton skeleton-name" />
          <div className="skeleton skeleton-time" />
        </div>
      </div>
      <div className="skeleton skeleton-content" />
      <div className="skeleton skeleton-content-short" />
      <div className="skeleton skeleton-image" />
    </div>
  );
}
