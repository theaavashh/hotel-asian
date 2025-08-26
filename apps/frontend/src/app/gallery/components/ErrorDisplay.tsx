interface ErrorDisplayProps {
  error: string;
}

export const ErrorDisplay: React.FC<ErrorDisplayProps> = ({ error }) => (
  <div className="min-h-screen flex items-center justify-center">
    <div className="text-center">
      <div className="text-red-500 text-xl mb-4">⚠️ Error Loading Gallery</div>
      <p className="text-gray-600 mb-4">{error}</p>
      <p className="text-sm text-gray-500">Showing sample images instead</p>
    </div>
  </div>
);
