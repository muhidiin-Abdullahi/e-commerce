const LoadingSpinner = ({ size = 'md', className = '' }) => {
  const sizes = { sm: 'w-4 h-4', md: 'w-8 h-8', lg: 'w-12 h-12' };
  return (
    <div className={`flex items-center justify-center ${className}`}>
      <div className={`${sizes[size]} border-2 border-lumina-green border-t-transparent rounded-full animate-spin`} />
    </div>
  );
};

export const PageLoader = () => (
  <div className="min-h-[400px] flex items-center justify-center">
    <LoadingSpinner size="lg" />
  </div>
);

export const EmptyState = ({ title, description, action }) => (
  <div className="text-center py-16 px-4">
    <h3 className="text-lg font-semibold text-lumina-dark mb-2">{title}</h3>
    {description && <p className="text-sm text-lumina-muted mb-6 max-w-sm mx-auto">{description}</p>}
    {action}
  </div>
);

export default LoadingSpinner;
