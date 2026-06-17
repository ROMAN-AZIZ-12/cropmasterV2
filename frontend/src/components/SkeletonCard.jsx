import '../styles/skeleton.css';

/**
 * SkeletonCard Component
 * Displays a skeleton card matching farmland/marketplace card layout
 * Perfect for list loading states
 */
export const SkeletonCard = () => {
  return (
    <div className="skeleton-card">
      <div className="skeleton-card-header">
        <div className="skeleton" style={{ width: '100%', height: '24px', marginBottom: '12px' }} />
        <div className="skeleton" style={{ width: '60%', height: '16px' }} />
      </div>
      <div className="skeleton-card-body">
        <div className="skeleton" style={{ width: '100%', height: '14px', marginBottom: '8px' }} />
        <div className="skeleton" style={{ width: '90%', height: '14px', marginBottom: '8px' }} />
        <div className="skeleton" style={{ width: '70%', height: '14px' }} />
      </div>
      <div className="skeleton-card-footer">
        <div className="skeleton" style={{ width: '40%', height: '20px' }} />
      </div>
    </div>
  );
};

export default SkeletonCard;
