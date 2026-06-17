import '../styles/skeleton.css';

/**
 * SkeletonText Component
 * Displays skeleton text lines matching paragraph/description layout
 * Useful for loading text content, descriptions, details
 */
export const SkeletonText = ({ lines = 3, lastLineWidth = '70%' }) => {
  return (
    <div className="skeleton-text-container">
      {Array.from({ length: lines - 1 }).map((_, i) => (
        <div key={i} className="skeleton-text-line">
          <div className="skeleton" style={{ width: '100%', height: '14px', marginBottom: '8px' }} />
        </div>
      ))}
      <div className="skeleton-text-line">
        <div className="skeleton" style={{ width: lastLineWidth, height: '14px' }} />
      </div>
    </div>
  );
};

export default SkeletonText;
