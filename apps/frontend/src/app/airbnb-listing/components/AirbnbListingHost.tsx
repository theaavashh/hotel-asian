export const AirbnbListingHost = () => {
  return (
    <section className="pb-8">
      <div className="flex items-start space-x-4">
        <div className="w-16 h-16 bg-gray-300 rounded-full flex items-center justify-center text-gray-600 font-medium text-xl">
          A
        </div>
        <div className="flex-1">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Hosted by Ami</h2>
          <div className="flex items-center space-x-4 text-sm text-gray-600 mb-4">
            <span>Superhost</span>
            <span>•</span>
            <span>13 years hosting</span>
          </div>
        </div>
      </div>
    </section>
  );
};
