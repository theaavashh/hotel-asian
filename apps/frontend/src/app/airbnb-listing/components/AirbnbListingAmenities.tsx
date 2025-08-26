export const AirbnbListingAmenities = () => {
  const amenities = [
    { 
      icon: '🔥', 
      name: 'Outdoor entertainment', 
      description: 'The sun beds and pool are great for summer trips.' 
    },
    { 
      icon: '🏋️', 
      name: 'At-home gym', 
      description: 'The treadmill, stationary bike, and free weights are ready for workouts.' 
    },
    { 
      icon: '📅', 
      name: 'Free cancellation', 
      description: 'Free cancellation before Feb 13' 
    }
  ];

  return (
    <section className="border-b border-gray-200 pb-8">
      <div className="space-y-6">
        {amenities.map((amenity, index) => (
          <div key={index} className="flex items-start space-x-3">
            <span className="text-2xl">{amenity.icon}</span>
            <div>
              <h3 className="font-medium text-gray-900">{amenity.name}</h3>
              <p className="text-sm text-gray-600">{amenity.description}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
