export const AirbnbListingAmenitiesOffered = () => {
  const amenities = [
    { name: 'City skyline view', icon: '🏙️', available: true },
    { name: 'Wifi', icon: '📶', available: true },
    { name: 'Free parking on premises', icon: '🚗', available: true },
    { name: 'Shared sauna', icon: '🧖', available: true },
    { name: 'Carbon monoxide alarm', icon: '🚨', available: false },
    { name: 'Lake view', icon: '🏞️', available: true },
    { name: 'Dedicated workspace', icon: '💼', available: true },
    { name: 'Pool', icon: '🏊', available: true },
    { name: 'TV', icon: '📺', available: true },
    { name: 'Smoke alarm', icon: '🚨', available: false },
  ];

  return (
    <section className="border-b border-gray-200 pb-8">
      <h2 className="text-2xl font-semibold text-gray-900 mb-6">What this place offers</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-y-4 gap-x-8">
        {amenities.map((amenity, index) => (
          <div key={index} className={`flex items-center ${!amenity.available ? 'text-gray-400 line-through' : 'text-gray-700'}`}>
            <span className="text-2xl mr-3">{amenity.icon}</span>
            <span className="text-base">
              {amenity.name}
            </span>
          </div>
        ))}
      </div>
      
      <button className="mt-6 px-6 py-3 border border-gray-300 rounded-lg font-semibold text-gray-800 hover:bg-gray-100 transition-colors">
        Show all 38 amenities
      </button>
    </section>
  );
};
