// frontend/src/components/common/Loader.jsx
export const Loader = ({ size = 'md', text = '' }) => {
  const sizes = {
    sm: 'w-4 h-4 border-2',
    md: 'w-8 h-8 border-3',
    lg: 'w-12 h-12 border-4',
  };

  return (
    <div className="flex flex-col items-center justify-center gap-4">
      <div
        className={`${sizes[size]} border-primary-500 border-t-transparent rounded-full animate-spin`}
      />
      {text && <p className="text-gray-600">{text}</p>}
    </div>
  );
};