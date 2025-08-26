import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function createSampleBlogs() {
  try {
    // First, let's find an admin user to be the author
    const adminUser = await prisma.user.findFirst({
      where: { role: 'ADMIN' }
    });

    if (!adminUser) {
      console.log('No admin user found. Please create an admin user first.');
      return;
    }

    const sampleBlogs = [
      {
        title: 'Welcome to Hotel Asian: Your Gateway to Luxury',
        slug: 'welcome-to-hotel-asian-your-gateway-to-luxury',
        excerpt: 'Discover the perfect blend of traditional hospitality and modern luxury at Hotel Asian, where every stay becomes a memorable experience.',
        content: `
          <h1>Welcome to Hotel Asian</h1>
          <p>Nestled in the heart of the city, Hotel Asian stands as a testament to exceptional hospitality and timeless elegance. Our commitment to providing an unparalleled guest experience has made us the preferred choice for discerning travelers from around the world.</p>
          
          <h2>Our Heritage</h2>
          <p>With decades of experience in the hospitality industry, Hotel Asian has perfected the art of blending traditional values with contemporary comforts. Every corner of our establishment tells a story of dedication, passion, and unwavering commitment to excellence.</p>
          
          <h2>Luxury Redefined</h2>
          <p>From our meticulously designed rooms to our world-class amenities, every aspect of Hotel Asian has been crafted with attention to detail. We believe that true luxury lies in the perfect balance of comfort, convenience, and personalized service.</p>
          
          <h3>What Sets Us Apart</h3>
          <ul>
            <li>Prime location in the heart of the city</li>
            <li>Exquisite dining experiences</li>
            <li>State-of-the-art facilities</li>
            <li>Personalized guest services</li>
            <li>Commitment to sustainability</li>
          </ul>
          
          <p>Whether you're visiting for business or leisure, Hotel Asian promises to exceed your expectations and create memories that will last a lifetime.</p>
        `,
        tags: ['Welcome', 'Luxury', 'Hospitality'],
        metaTitle: 'Welcome to Hotel Asian - Luxury Hospitality',
        metaDescription: 'Discover luxury hospitality at Hotel Asian. Experience traditional values with modern comforts in the heart of the city.',
        status: 'PUBLISHED',
        authorId: adminUser.id
      },
      {
        title: 'Top 10 Must-Visit Attractions Near Hotel Asian',
        slug: 'top-10-must-visit-attractions-near-hotel-asian',
        excerpt: 'Explore the best attractions and landmarks that are just minutes away from Hotel Asian, making your stay both convenient and exciting.',
        content: `
          <h1>Top 10 Must-Visit Attractions Near Hotel Asian</h1>
          <p>One of the many advantages of staying at Hotel Asian is our prime location, which puts you within easy reach of the city's most iconic attractions. Here's our curated list of must-visit places:</p>
          
          <h2>1. Historic City Center</h2>
          <p>Just a 5-minute walk from our hotel, the historic city center offers a fascinating glimpse into the city's rich heritage. Stroll through cobblestone streets and admire centuries-old architecture.</p>
          
          <h2>2. Central Park Gardens</h2>
          <p>A peaceful oasis in the heart of the city, perfect for morning walks or evening relaxation. The gardens feature beautiful landscaping and seasonal flower displays.</p>
          
          <h2>3. Cultural Museum</h2>
          <p>Home to an impressive collection of local artifacts and contemporary art, the museum is a must-visit for culture enthusiasts.</p>
          
          <h2>4. Shopping District</h2>
          <p>From luxury boutiques to local markets, the nearby shopping district offers something for every shopper and budget.</p>
          
          <h2>5. Riverside Promenade</h2>
          <p>Enjoy scenic river views and fresh air while walking along the beautifully maintained promenade.</p>
          
          <h3>Planning Your Visit</h3>
          <p>Our concierge team can help you plan the perfect itinerary and arrange guided tours to these attractions. We also offer special packages that include admission to multiple sites.</p>
        `,
        tags: ['Attractions', 'Tourism', 'Local Guide'],
        metaTitle: 'Top Attractions Near Hotel Asian - Local Guide',
        metaDescription: 'Discover the best attractions near Hotel Asian. Our guide covers the top 10 must-visit places within walking distance.',
        status: 'PUBLISHED',
        authorId: adminUser.id
      },
      {
        title: 'Culinary Excellence: A Journey Through Our Restaurant',
        slug: 'culinary-excellence-a-journey-through-our-restaurant',
        excerpt: 'Embark on a culinary adventure at Hotel Asian restaurant, where traditional flavors meet innovative cooking techniques.',
        content: `
          <h1>Culinary Excellence at Hotel Asian</h1>
          <p>At Hotel Asian, we believe that exceptional dining is an integral part of the luxury experience. Our restaurant combines traditional recipes with modern culinary techniques to create unforgettable dining experiences.</p>
          
          <h2>Our Culinary Philosophy</h2>
          <p>We source the finest local ingredients and work with experienced chefs who bring passion and creativity to every dish. Our menu reflects the rich culinary heritage of the region while incorporating contemporary influences.</p>
          
          <h2>Signature Dishes</h2>
          <h3>Traditional Favorites</h3>
          <ul>
            <li>Grilled Salmon with Herbs</li>
            <li>Beef Tenderloin with Red Wine Sauce</li>
            <li>Fresh Seafood Platter</li>
            <li>Vegetarian Delight</li>
          </ul>
          
          <h3>Chef's Specials</h3>
          <p>Our talented chefs create daily specials that showcase seasonal ingredients and innovative cooking methods. These dishes are available for a limited time and offer a unique dining experience.</p>
          
          <h2>Dining Experience</h2>
          <p>Our restaurant provides an elegant atmosphere perfect for romantic dinners, business meetings, or family celebrations. We also offer private dining rooms for special occasions.</p>
          
          <h3>Reservations</h3>
          <p>To ensure the best dining experience, we recommend making reservations in advance. Our team can accommodate special dietary requirements and create personalized menus for special events.</p>
        `,
        tags: ['Dining', 'Cuisine', 'Restaurant'],
        metaTitle: 'Culinary Excellence at Hotel Asian Restaurant',
        metaDescription: 'Experience exceptional dining at Hotel Asian. Discover traditional flavors with modern techniques in our elegant restaurant.',
        status: 'PUBLISHED',
        authorId: adminUser.id
      }
    ];

    for (const blogData of sampleBlogs) {
      const blog = await prisma.blog.create({
        data: blogData
      });
      console.log(`Created blog: ${blog.title}`);
    }

    console.log('Sample blogs created successfully!');
  } catch (error) {
    console.error('Error creating sample blogs:', error);
  } finally {
    await prisma.$disconnect();
  }
}

createSampleBlogs();
