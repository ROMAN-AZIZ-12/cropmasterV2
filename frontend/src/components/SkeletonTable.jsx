import '../styles/skeleton.css';

/**
 * SkeletonTable Component
 * Displays skeleton table rows matching transaction/listing table layout
 * Displays multiple rows for list loading
 */
export const SkeletonTable = ({ rows = 5 }) => {
  return (
    <div className="skeleton-table-container">
      {/* Table Header */}
      <div className="skeleton-table-header">
        <div className="skeleton-table-cell" style={{ width: '20%' }} />
        <div className="skeleton-table-cell" style={{ width: '25%' }} />
        <div className="skeleton-table-cell" style={{ width: '20%' }} />
        <div className="skeleton-table-cell" style={{ width: '20%' }} />
        <div className="skeleton-table-cell" style={{ width: '15%' }} />
      </div>

      {/* Table Rows */}
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="skeleton-table-row">
          <div className="skeleton-table-cell" style={{ width: '20%' }}>
            <div className="skeleton" style={{ width: '100%', height: '16px' }} />
          </div>
          <div className="skeleton-table-cell" style={{ width: '25%' }}>
            <div className="skeleton" style={{ width: '100%', height: '16px' }} />
          </div>
          <div className="skeleton-table-cell" style={{ width: '20%' }}>
            <div className="skeleton" style={{ width: '100%', height: '16px' }} />
          </div>
          <div className="skeleton-table-cell" style={{ width: '20%' }}>
            <div className="skeleton" style={{ width: '100%', height: '16px' }} />
          </div>
          <div className="skeleton-table-cell" style={{ width: '15%' }}>
            <div className="skeleton" style={{ width: '100%', height: '16px' }} />
          </div>
        </div>
      ))}
    </div>
  );
};

export default SkeletonTable;
