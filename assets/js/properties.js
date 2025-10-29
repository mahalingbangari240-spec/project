// Property database
const properties = [
  {
    id: 1,
    title: "Luxury Villa in Beverly Hills",
    price: 85000,
    type: "rent",
    image: "./assets/images/property-1.jpg",
    location: "Beverly Hills, California",
    bedrooms: 4,
    bathrooms: 3,
    sqft: 4500,
    description: "Stunning luxury villa with panoramic city views, modern amenities, and spacious living areas. Perfect for those seeking elegance and comfort.",
    amenities: ["parking", "pool", "security", "smart"],
    photos: 8,
    videos: 2,
    featured: true
  },
  {
    id: 2,
    title: "Modern Downtown Apartment",
    price: 650000,
    type: "buy",
    image: "./assets/images/property-2.jpg",
    location: "Downtown Manhattan, New York",
    bedrooms: 2,
    bathrooms: 2,
    sqft: 1850,
    description: "Contemporary apartment in the heart of the city with floor-to-ceiling windows, gourmet kitchen, and luxury finishes throughout.",
    amenities: ["security", "smart", "beds"],
    photos: 12,
    videos: 1,
    featured: true
  },
  {
    id: 3,
    title: "Cozy Family Home",
    price: 3200,
    type: "rent",
    image: "./assets/images/property-3.jpg",
    location: "Suburban Oak Park, Chicago",
    bedrooms: 3,
    bathrooms: 2,
    sqft: 2200,
    description: "Charming family home in a quiet neighborhood with a large backyard, updated kitchen, and close to excellent schools.",
    amenities: ["parking", "playground", "library"],
    photos: 6,
    videos: 1,
    featured: true
  },
  {
    id: 4,
    title: "Beachfront Paradise Villa",
    price: 1250000,
    type: "buy",
    image: "./assets/images/property-4.png",
    location: "Malibu Beach, California",
    bedrooms: 5,
    bathrooms: 4,
    sqft: 5800,
    description: "Exclusive beachfront property with direct ocean access, infinity pool, home theater, and breathtaking sunset views.",
    amenities: ["parking", "pool", "security", "smart", "beds", "medical"],
    photos: 15,
    videos: 3,
    featured: true,
    dreamHome: true
  },
  {
    id: 5,
    title: "Urban Loft Space",
    price: 4500,
    type: "rent",
    image: "./assets/images/property-1.jpg",
    location: "Arts District, Los Angeles",
    bedrooms: 1,
    bathrooms: 1,
    sqft: 1200,
    description: "Trendy industrial loft with exposed brick, high ceilings, and modern finishes in the vibrant arts district.",
    amenities: ["parking", "smart"],
    photos: 5,
    videos: 1,
    featured: false
  },
  {
    id: 6,
    title: "Suburban Family Estate",
    price: 890000,
    type: "buy",
    image: "./assets/images/property-2.jpg",
    location: "Belmont Gardens, Chicago",
    bedrooms: 4,
    bathrooms: 3,
    sqft: 3800,
    description: "Spacious estate with chef's kitchen, home office, finished basement, and beautifully landscaped grounds.",
    amenities: ["parking", "security", "playground", "library"],
    photos: 10,
    videos: 2,
    featured: false
  }
];

// Render property cards
function renderPropertyCard(property) {
  const badge = property.type === 'rent' ? 
    '<div class="card-badge green">For Rent</div>' : 
    '<div class="card-badge orange">For Sale</div>';
  
  const priceLabel = property.type === 'rent' ? '/Month' : '';
  
  return `
    <li>
      <div class="property-card">
        <figure class="card-banner">
          <a href="property-detail.html?id=${property.id}">
            <img src="${property.image}" alt="${property.title}" class="w-100">
          </a>
          ${badge}
          <div class="banner-actions">
            <button class="banner-actions-btn">
              <ion-icon name="location"></ion-icon>
              <address>${property.location}</address>
            </button>
            <button class="banner-actions-btn">
              <ion-icon name="camera"></ion-icon>
              <span>${property.photos}</span>
            </button>
            <button class="banner-actions-btn">
              <ion-icon name="film"></ion-icon>
              <span>${property.videos}</span>
            </button>
          </div>
        </figure>

        <div class="card-content">
          <div class="card-price">
            <strong>$${property.price.toLocaleString()}</strong>${priceLabel}
          </div>

          <h3 class="h3 card-title">
            <a href="property-detail.html?id=${property.id}">${property.title}</a>
          </h3>

          <p class="card-text">${property.description.substring(0, 80)}...</p>

          <ul class="card-list">
            <li class="card-item">
              <strong>${property.bedrooms}</strong>
              <ion-icon name="bed-outline"></ion-icon>
              <span>Bedrooms</span>
            </li>
            <li class="card-item">
              <strong>${property.bathrooms}</strong>
              <ion-icon name="man-outline"></ion-icon>
              <span>Bathrooms</span>
            </li>
            <li class="card-item">
              <strong>${property.sqft}</strong>
              <ion-icon name="square-outline"></ion-icon>
              <span>Square Ft</span>
            </li>
          </ul>
        </div>

        <div class="card-footer">
          <div class="card-author">
            <figure class="author-avatar">
              <img src="./assets/images/author.jpg" alt="Estate Agent" class="w-100">
            </figure>
            <div>
              <p class="author-name">
                <a href="#">William Seklo</a>
              </p>
              <p class="author-title">Estate Agent</p>
            </div>
          </div>

          <div class="card-footer-actions">
            <button class="card-footer-actions-btn">
              <ion-icon name="resize-outline"></ion-icon>
            </button>
            <button class="card-footer-actions-btn">
              <ion-icon name="heart-outline"></ion-icon>
            </button>
            <button class="card-footer-actions-btn">
              <ion-icon name="add-circle-outline"></ion-icon>
            </button>
          </div>
        </div>
      </div>
    </li>
  `;
}

// Load properties on homepage
if (document.getElementById('propertyList')) {
  const propertyList = document.getElementById('propertyList');
  const featuredProperties = properties.filter(p => p.featured);
  propertyList.innerHTML = featuredProperties.map(renderPropertyCard).join('');
}

// Export for use in other pages
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { properties, renderPropertyCard };
}