export const AirbnbListingReviews = () => {
  const reviews = [
    {
      name: 'Sarah',
      date: 'December 2023',
      rating: 5,
      comment: 'Absolutely stunning villa with breathtaking ocean views. The private pool was perfect for our family. Highly recommend!'
    },
    {
      name: 'Michael',
      date: 'November 2023',
      rating: 5,
      comment: 'Perfect location and the amenities were top-notch. The host was very responsive and helpful throughout our stay.'
    },
    {
      name: 'Emily',
      date: 'October 2023',
      rating: 5,
      comment: 'This place exceeded our expectations. The beach access was incredible and the villa was spotlessly clean.'
    }
  ];

  return (
    <section className="border-b border-gray-200 pb-8">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-2">
          <svg className="w-5 h-5 text-red-500" fill="currentColor" viewBox="0 0 20 20">
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
          <span className="text-xl font-semibold text-gray-900">4.98</span>
          <span className="text-gray-600">•</span>
          <span className="text-gray-600">127 reviews</span>
        </div>
        <button className="text-sm font-medium text-gray-900 underline hover:no-underline">
          Show all reviews
        </button>
      </div>

      <div className="space-y-6">
        {reviews.map((review, index) => (
          <div key={index} className="border-b border-gray-100 pb-6 last:border-b-0">
            <div className="flex items-center space-x-2 mb-2">
              <div className="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center text-gray-600 font-medium">
                {review.name.charAt(0)}
              </div>
              <div>
                <div className="font-medium text-gray-900">{review.name}</div>
                <div className="text-sm text-gray-600">{review.date}</div>
              </div>
            </div>
            <div className="flex items-center mb-2">
              {[...Array(5)].map((_, i) => (
                <svg
                  key={i}
                  className={`w-4 h-4 ${i < review.rating ? 'text-red-500' : 'text-gray-300'}`}
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
              ))}
            </div>
            <p className="text-gray-700">{review.comment}</p>
          </div>
        ))}
      </div>
    </section>
  );
};
