import { cn } from '../../utils/helpers';

const Input = ({ label, error, className, ...props }) => {
  return (
    <div className="w-full">
      {label && (
        <label className="block text-xs font-semibold text-lumina-green mb-1.5 uppercase tracking-wide">
          {label}
        </label>
      )}
      <input
        className={cn(
          'w-full px-4 py-3 bg-lumina-mint/50 border border-lumina-border rounded-lg text-sm outline-none transition-colors',
          'focus:border-lumina-green focus:ring-1 focus:ring-lumina-green/20',
          'placeholder:text-gray-400',
          error && 'border-red-400',
          className
        )}
        {...props}
      />
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  );
};

export default Input;
