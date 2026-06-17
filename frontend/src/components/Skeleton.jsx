import '../styles/skeleton.css';

/**
 * Base Skeleton Component
 * Generic skeleton loader with pulse animation
 * Use this for custom-shaped skeletons or extend with SkeletonCard, SkeletonTable, SkeletonText
 */
export const Skeleton = ({ width = '100%', height = '20px', borderRadius = '4px', className = '' }) => {
  return (
    <div
      className={`skeleton ${className}`}
      style={{
        width,
        height,
        borderRadius,
      }}
    />
  );
};

export default Skeleton;
