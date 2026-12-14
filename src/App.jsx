
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

import {
  Search,
  MapPin,
  ShoppingBag,
  Clock,
  Star,
  Menu,
  X,
  Plus,
  Minus,
  Store,
  Navigation,
  Heart,
  ChevronRight,
  ShoppingCart,
  MoreHorizontal,
  LocateFixed,
  LoaderCircle,
  CheckCircle2,
  AlertCircle
} from "lucide-react";

import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMap,
  CircleMarker
} from "react-leaflet";

import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "./App.css";

/* =========================================
   INDIA TIME-BASED EXPERIENCE
   No live clock in header.
========================================= */

function getIndiaTimeInfo() {
  const hour = Number(
    new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      hourCycle: "h23"
    }).format(new Date())
  );

  const periods = {
    morning: {
      period: "morning",
      greeting: "Good Morning",
      eyebrow: "YOUR MORNING, MADE DELICIOUS",
      headline: "Subah ki bhookh?",
      highlight: "NASTA NOW!",
      subtitle:
        "Start your day with fresh breakfast, hot chai and delicious local favourites.",
      sticker: "GOOD MORNING!",
      food: "Fresh Breakfast",
      foodEmoji: "🥞",
      image:
        "https://images.unsplash.com/photo-1630383249896-424e482df921?w=1000",
      searchPlaceholder: "Search dosa, idli, chai, breakfast...",
      pointOne: "Fresh breakfast",
      pointTwo: "Nearby stalls",
      pointThree: "Support local"
    },

    afternoon: {
      period: "afternoon",
      greeting: "Good Afternoon",
      eyebrow: "YOUR AFTERNOON, MADE DELICIOUS",
      headline: "Lunch ka time?",
      highlight: "NASTA NOW!",
      subtitle:
        "Enjoy delicious meals, local flavours and tasty food from nearby vendors.",
      sticker: "HAPPY AFTERNOON!",
      food: "Fresh Lunch",
      foodEmoji: "🍛",
      image:
        "https://images.unsplash.com/photo-1547592180-85f173990554?w=1000",
      searchPlaceholder: "Search lunch, meals, snacks, vendors...",
      pointOne: "Fresh meals",
      pointTwo: "Nearby vendors",
      pointThree: "Local flavours"
    },

    evening: {
      period: "evening",
      greeting: "Good Evening",
      eyebrow: "YOUR EVENING, MADE DELICIOUS",
      headline: "Shaam ki chai?",
      highlight: "NASTA NOW!",
      subtitle:
        "Discover hot chai, crispy snacks and your favourite evening treats nearby.",
      sticker: "GOOD EVENING!",
      food: "Evening Snacks",
      foodEmoji: "☕",
      image:
        "https://images.unsplash.com/photo-1571934811356-5cc061b6821f?w=1000",
      searchPlaceholder: "Search chai, samosa, pakoda, snacks...",
      pointOne: "Hot chai",
      pointTwo: "Nearby stalls",
      pointThree: "Evening treats"
    },

    night: {
      period: "night",
      greeting: "Good Night",
      eyebrow: "YOUR NIGHT, MADE DELICIOUS",
      headline: "Raat ki bhookh?",
      highlight: "NASTA NOW!",
      subtitle:
        "Looking for a late-night bite? Explore available local food options.",
      sticker: "GOOD NIGHT!",
      food: "Late Night Bites",
      foodEmoji: "🌙",
      image:
        "https://images.unsplash.com/photo-151500319-7210-e0cd7184f8b5?w=1000",
      searchPlaceholder: "Search food, snacks, vendors...",
      pointOne: "Late-night bites",
      pointTwo: "Explore nearby",
      pointThree: "Local favourites"
    }
  };

  if (hour >= 5 && hour < 12) return periods.morning;
  if (hour >= 12 && hour < 17) return periods.afternoon;
  if (hour >= 17 && hour < 21) return periods.evening;

  return periods.night;
}

/* =========================================
   SAMPLE VENDORS
   Demo data only.
========================================= */

const vendors = [
  {
    id: 1,
    name: "Babu Bhai Breakfast",
    type: "South Indian",
    rating: 4.8,
    time: "10-15 min",
    distance: "0.8 km",
    location: "Saheed Nagar, Bhubaneswar",
    price: 35,
    image:
      "https://images.unsplash.com/photo-1630383249896-424e482df921?w=700",
    lat: 20.2961,
    lng: 85.8245,
    tag: "Popular",
    items: [
      {
        id: 101,
        name: "Masala Dosa",
        price: 60,
        image:
          "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=400"
      },
      {
        id: 102,
        name: "Idli Sambar",
        price: 35,
        image:
          "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=400"
      },
      {
        id: 103,
        name: "Vada Sambar",
        price: 40,
        image:
          "https://images.unsplash.com/photo-1606491956689-2ea866880c84?w=400"
      }
    ]
  },

  {
    id: 2,
    name: "Morning Chai Point",
    type: "Tea & Snacks",
    rating: 4.6,
    time: "5-10 min",
    distance: "1.2 km",
    location: "Vani Vihar, Bhubaneswar",
    price: 15,
    image:
      "https://images.unsplash.com/photo-1571934811356-5cc061b6821f?w=700",
    lat: 20.3008,
    lng: 85.8415,
    tag: "Quick Bites",
    items: [
      {
        id: 201,
        name: "Masala Chai",
        price: 15,
        image:
          "https://images.unsplash.com/photo-1571934811356-5cc061b6821f?w=400"
      },
      {
        id: 202,
        name: "Samosa",
        price: 15,
        image:
          "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=400"
      },
      {
        id: 203,
        name: "Bread Pakoda",
        price: 25,
        image:
          "https://images.unsplash.com/photo-1601050690117-94f5f6fa8bd7?w=400"
      }
    ]
  },

  {
    id: 3,
    name: "Odia Tiffin House",
    type: "Odia Breakfast",
    rating: 4.9,
    time: "15-20 min",
    distance: "1.5 km",
    location: "Rasulgarh, Bhubaneswar",
    price: 30,
    image:
      "https://images.unsplash.com/photo-1547592180-85f173990554?w=700",
    lat: 20.3025,
    lng: 85.8622,
    tag: "Local Favourite",
    items: [
      {
        id: 301,
        name: "Dahibara Aloodum",
        price: 50,
        image:
          "https://images.unsplash.com/photo-1547592180-85f173990554?w=400"
      },
      {
        id: 302,
        name: "Chakuli Pitha",
        price: 30,
        image:
          "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=400"
      },
      {
        id: 303,
        name: "Ghuguni",
        price: 25,
        image:
          "https://images.unsplash.com/photo-1547592180-85f173990554?w=400"
      }
    ]
  },

  {
    id: 4,
    name: "Healthy Morning Cafe",
    type: "Healthy Food",
    rating: 4.7,
    time: "15-20 min",
    distance: "2 km",
    location: "Patia, Bhubaneswar",
    price: 45,
    image:
      "https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=700",
    lat: 20.3542,
    lng: 85.8194,
    tag: "Healthy",
    items: [
      {
        id: 401,
        name: "Fruit Bowl",
        price: 70,
        image:
          "https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=400"
      },
      {
        id: 402,
        name: "Poha",
        price: 45,
        image:
          "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=400"
      },
      {
        id: 403,
        name: "Veg Sandwich",
        price: 55,
        image:
          "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=400"
      }
    ]
  }
];

/* =========================================
   CATEGORIES
========================================= */

const categories = [
  { name: "All", icon: "🍽️" },
  { name: "South Indian", icon: "🥞" },
  { name: "Odia Breakfast", icon: "🍛" },
  { name: "Tea & Snacks", icon: "☕" },
  { name: "Healthy Food", icon: "🥗" }
];

/* =========================================
   MAP ICONS
========================================= */

const markerIcon = new L.DivIcon({
  className: "vendor-marker",
  html: '<div class="marker-pin">🍳</div>',
  iconSize: [38, 38],
  iconAnchor: [19, 38]
});

const userMarkerIcon = new L.DivIcon({
  className: "user-location-marker",
  html: '<div class="user-marker-pin"><span></span></div>',
  iconSize: [30, 30],
  iconAnchor: [15, 15]
});

/* =========================================
   MAP FOCUS
========================================= */

function MapFocus({ position }) {
  const map = useMap();

  useEffect(() => {
    if (position) {
      map.flyTo(position, 15, {
        duration: 1
      });
    }
  }, [map, position]);

  return null;
}

/* =========================================
   REVERSE GEOCODING
========================================= */

async function getReadableAddress(latitude, longitude) {
  const url =
    `https://nominatim.openstreetmap.org/reverse` +
    `?format=jsonv2` +
    `&lat=${latitude}` +
    `&lon=${longitude}` +
    `&addressdetails=1` +
    `&accept-language=en`;

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error("Address lookup failed");
  }

  const data = await response.json();
  const address = data.address || {};

  const area =
    address.neighbourhood ||
    address.suburb ||
    address.residential ||
    address.quarter ||
    address.road ||
    address.village ||
    address.town ||
    address.city_district ||
    address.city;

  const city =
    address.city ||
    address.town ||
    address.village ||
    address.city_district;

  const state = address.state;

  const parts = [];

  if (area) {
    parts.push(area);
  }

  if (
    city &&
    city.toLowerCase() !== area?.toLowerCase()
  ) {
    parts.push(city);
  }

  if (
    state &&
    !parts.some(
      part => part.toLowerCase() === state.toLowerCase()
    )
  ) {
    parts.push(state);
  }

  return parts.length
    ? parts.join(", ")
    : data.display_name || "Current GPS location";
}

/* =========================================
   MAIN APP
========================================= */

export default function App() {
  const [timeInfo, setTimeInfo] = useState(getIndiaTimeInfo);

  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);

  const [cart, setCart] = useState([]);
  const [favourites, setFavourites] = useState([]);

  const [cartOpen, setCartOpen] = useState(false);
  const [vendorOpen, setVendorOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);

  const [loginMenuOpen, setLoginMenuOpen] = useState(false);
  const [signupMenuOpen, setSignupMenuOpen] = useState(false);

  const [showOnlyFavourites, setShowOnlyFavourites] =
    useState(false);

  const [position, setPosition] = useState([
    20.2961,
    85.8245
  ]);

  const [userPosition, setUserPosition] = useState(null);

  const [locationText, setLocationText] = useState(
    "Bhubaneswar, Odisha"
  );

  const [locationLoading, setLocationLoading] =
    useState(false);

  const [locationError, setLocationError] = useState("");

  const [customerName, setCustomerName] = useState("");
  const [orderMessage, setOrderMessage] = useState("");

  /* =========================================
     TIME UPDATE
  ========================================= */

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeInfo(getIndiaTimeInfo());
    }, 60000);

    return () => clearInterval(timer);
  }, []);

  /* =========================================
     FILTER VENDORS
  ========================================= */

  const filtered = vendors.filter(v => {
    const matchesCategory =
      category === "All" || v.type === category;

    const query = search.trim().toLowerCase();

    const matchesSearch =
      !query ||
      v.name.toLowerCase().includes(query) ||
      v.type.toLowerCase().includes(query) ||
      v.location.toLowerCase().includes(query) ||
      v.items.some(item =>
        item.name.toLowerCase().includes(query)
      );

    const matchesFavourite =
      !showOnlyFavourites ||
      favourites.includes(v.id);

    return (
      matchesCategory &&
      matchesSearch &&
      matchesFavourite
    );
  });

  /* =========================================
     CART
  ========================================= */

  const addToCart = (item, vendor) => {
    setOrderMessage("");

    setCart(old => {
      const found = old.find(
        x => x.id === item.id
      );

      if (found) {
        return old.map(x =>
          x.id === item.id
            ? { ...x, qty: x.qty + 1 }
            : x
        );
      }

      return [
        ...old,
        {
          ...item,
          qty: 1,
          vendorName: vendor.name
        }
      ];
    });
  };

  const changeQty = (id, amount) => {
    setCart(old =>
      old
        .map(item =>
          item.id === id
            ? {
                ...item,
                qty: item.qty + amount
              }
            : item
        )
        .filter(item => item.qty > 0)
    );
  };

  const total = cart.reduce(
    (sum, item) =>
      sum + item.price * item.qty,
    0
  );

  const cartCount = cart.reduce(
    (sum, item) => sum + item.qty,
    0
  );

  /* =========================================
     FAVOURITES
  ========================================= */

  const toggleFavourite = vendorId => {
    setFavourites(old =>
      old.includes(vendorId)
        ? old.filter(id => id !== vendorId)
        : [...old, vendorId]
    );
  };

  const showFavourites = () => {
    closeMore();

    setCategory("All");
    setSearch("");
    setShowOnlyFavourites(true);

    setTimeout(() => {
      document.getElementById("explore")?.scrollIntoView({
        behavior: "smooth"
      });
    }, 100);
  };

  /* =========================================
     GPS LOCATION
  ========================================= */

  const locateMe = () => {
    if (!navigator.geolocation) {
      setLocationError(
        "Your browser does not support GPS location."
      );

      return;
    }

    setLocationLoading(true);
    setLocationError("");

    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        const latitude = coords.latitude;
        const longitude = coords.longitude;

        setUserPosition([latitude, longitude]);
        setPosition([latitude, longitude]);

        setLocationText("GPS detected");

        try {
          const readableAddress =
            await getReadableAddress(
              latitude,
              longitude
            );

          setLocationText(readableAddress);
        } catch (error) {
          console.error(
            "Reverse geocoding error:",
            error
          );

          setLocationText("GPS location detected");

          setLocationError(
            "GPS detected, but street/area name could not be loaded."
          );
        } finally {
          setLocationLoading(false);
        }
      },

      error => {
        setLocationLoading(false);

        if (error.code === 1) {
          setLocationError(
            "Location permission denied. Allow location access in browser settings."
          );
        } else if (error.code === 2) {
          setLocationError(
            "GPS location unavailable. Please try again."
          );
        } else if (error.code === 3) {
          setLocationError(
            "Location request timed out. Please try again."
          );
        } else {
          setLocationError(
            "Unable to detect your current location."
          );
        }
      },

      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0
      }
    );
  };

  /* =========================================
     DEMO ORDER
  ========================================= */

  const placeDemoOrder = () => {
    if (!customerName.trim()) {
      alert("Please enter your name first.");
      return;
    }

    if (cart.length === 0) {
      alert("Your cart is empty.");
      return;
    }

    setOrderMessage(
      `Thank you ${customerName}! Your demo order total is ₹${total}. Real ordering and payment are not enabled yet.`
    );

    setCart([]);
    setCustomerName("");
  };

  /* =========================================
     COMMON HELPERS
  ========================================= */

  const closeMore = () => {
    setMoreOpen(false);
  };

  const scrollToSection = id => {
    closeMore();
    setVendorOpen(false);

    setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({
        behavior: "smooth"
      });
    }, 100);
  };

  const showComingSoon = feature => {
    closeMore();
    alert(`${feature} feature is coming soon!`);
  };

  const resetExplore = () => {
    setCategory("All");
    setSearch("");
    setShowOnlyFavourites(false);
  };

  /* =========================================
     RENDER
  ========================================= */

  return (
    <div className={`app app-${timeInfo.period}`}>

      {/* HEADER */}

      <header className="topbar">

        <a
          className="brand"
          href="#"
          onClick={e => {
            e.preventDefault();
            resetExplore();
            window.scrollTo({
              top: 0,
              behavior: "smooth"
            });
          }}
        >
          <span className="brand-icon">🍳</span>

          <span>
            NASTA<span className="brand-green">NOW</span>
            <small>
              {timeInfo.greeting.toUpperCase()} · NASTA NOW
            </small>
          </span>
        </a>

        <nav className="nav-links">
          <button
            className="more-options-button"
            onClick={() => setMoreOpen(true)}
          >
            <MoreHorizontal size={19} />
            MORE OPTIONS
            <ChevronRight size={15} />
          </button>
        </nav>

        <div className="header-actions">

          {/* LOCATION */}

          <button
            className="location-button"
            onClick={locateMe}
            disabled={locationLoading}
            title="Detect my current location"
          >
            {locationLoading ? (
              <LoaderCircle
                size={17}
                className="location-loader"
              />
            ) : (
              <MapPin size={17} />
            )}

            <span>
              {locationLoading
                ? "Detecting location..."
                : locationText}
            </span>
          </button>

          {/* LOGIN */}

          <div className="auth-dropdown">
            <button
              className="cart-button"
              onClick={() => {
                setLoginMenuOpen(!loginMenuOpen);
                setSignupMenuOpen(false);
              }}
            >
              Login
              <ChevronRight size={15} />
            </button>

            {loginMenuOpen && (
              <div className="auth-dropdown-menu">
                <Link
                  to="/customer/login"
                  onClick={() => setLoginMenuOpen(false)}
                >
                  Customer Login
                </Link>

                <Link
                  to="/vendor/login"
                  onClick={() => setLoginMenuOpen(false)}
                >
                  <Store size={16} />
                  Vendor Login
                </Link>
              </div>
            )}
          </div>

          {/* SIGN UP */}

          <div className="auth-dropdown">
            <button
              className="cart-button"
              onClick={() => {
                setSignupMenuOpen(!signupMenuOpen);
                setLoginMenuOpen(false);
              }}
            >
              Sign Up
              <ChevronRight size={15} />
            </button>

            {signupMenuOpen && (
              <div className="auth-dropdown-menu">
                <Link
                  to="/customer/signup"
                  onClick={() => setSignupMenuOpen(false)}
                >
                  Customer Sign Up
                </Link>

                <Link
                  to="/vendor/signup"
                  onClick={() => setSignupMenuOpen(false)}
                >
                  <Store size={16} />
                  Vendor Sign Up
                </Link>
              </div>
            )}
          </div>

          {/* CART */}

          <button
            className="cart-button"
            onClick={() => setCartOpen(true)}
          >
            <ShoppingBag size={19} />
            Cart

            {cartCount > 0 && (
              <span className="cart-count">
                {cartCount}
              </span>
            )}
          </button>

          {/* MOBILE MENU */}

          <button
            className="mobile-menu"
            onClick={() => setVendorOpen(true)}
            aria-label="Open menu"
          >
            <Menu />
          </button>

        </div>
      </header>

      <main>

        {/* HERO */}

        <section className={`hero hero-${timeInfo.period}`}>

          <div className="hero-content">

            <span className="eyebrow">
              <span className="live-dot"></span>
              {timeInfo.eyebrow}
            </span>

            <h1>
              {timeInfo.headline}
              <br />
              <span>{timeInfo.highlight}</span>
            </h1>

            <p>{timeInfo.subtitle}</p>

            <div className="hero-search">
              <Search size={21} />

              <input
                value={search}
                onChange={e => {
                  setSearch(e.target.value);
                  setShowOnlyFavourites(false);
                }}
                placeholder={timeInfo.searchPlaceholder}
              />

              <button
                onClick={() => scrollToSection("explore")}
              >
                Search
              </button>
            </div>

            <div className="hero-points">
              <span>
                <Clock size={16} />
                {timeInfo.pointOne}
              </span>

              <span>
                <MapPin size={16} />
                {timeInfo.pointTwo}
              </span>

              <span>
                <Heart size={16} />
                {timeInfo.pointThree}
              </span>
            </div>

          </div>

          <div className="hero-image">

            <img
              src={timeInfo.image}
              alt={timeInfo.food}
              key={timeInfo.period}
            />

            <div className="floating-card">
              <span className="floating-emoji">
                {timeInfo.foodEmoji}
              </span>

              <div>
                <b>{timeInfo.food}</b>
                <small>
                  Discover local vendors near you
                </small>
              </div>
            </div>

            <div className="hero-sticker">
              {timeInfo.sticker}
            </div>

          </div>

        </section>

        {/* STATS */}

        <section className="stats-strip">
          <div>
            <strong>Local</strong>
            <span>Food vendors</span>
          </div>

          <div>
            <strong>Fresh</strong>
            <span>Food options</span>
          </div>

          <div>
            <strong>Easy</strong>
            <span>Pickup experience</span>
          </div>

          <div>
            <strong>Support</strong>
            <span>Small businesses</span>
          </div>
        </section>

        {/* EXPLORE */}

        <section className="section" id="explore">

          <div className="section-heading">

            <div>
              <span className="eyebrow">
                EXPLORE YOUR TASTE
              </span>

              <h2>
                What's on your <span>plate?</span>
              </h2>

              <p>
                Find something delicious near you.
              </p>
            </div>

            <button
              className="text-link"
              onClick={resetExplore}
            >
              View all
              <ChevronRight size={17} />
            </button>

          </div>

          {/* CATEGORY FILTER */}

          <div className="categories">

            {categories.map(c => (
              <button
                key={c.name}
                className={`category-chip ${
                  category === c.name &&
                  !showOnlyFavourites
                    ? "active"
                    : ""
                }`}
                onClick={() => {
                  setCategory(c.name);
                  setShowOnlyFavourites(false);
                }}
              >
                <span>{c.icon}</span>
                {c.name}
              </button>
            ))}

            <button
              className={`category-chip ${
                showOnlyFavourites ? "active" : ""
              }`}
              onClick={() => {
                setCategory("All");
                setShowOnlyFavourites(true);
              }}
            >
              <Heart size={16} />
              Favourites
            </button>

          </div>

          {/* VENDOR GRID */}

          <div className="vendor-grid">

            {filtered.map(v => (
              <article
                className="vendor-card"
                key={v.id}
              >

                <div
                  className="vendor-image"
                  onClick={() => setSelected(v)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={e => {
                    if (e.key === "Enter") {
                      setSelected(v);
                    }
                  }}
                >

                  <img
                    src={v.image}
                    alt={v.name}
                  />

                  <span className="vendor-tag">
                    {v.tag}
                  </span>

                  <button
                    className={`heart-button ${
                      favourites.includes(v.id)
                        ? "active"
                        : ""
                    }`}
                    aria-label="Toggle favourite"
                    onClick={e => {
                      e.stopPropagation();
                      toggleFavourite(v.id);
                    }}
                  >
                    <Heart
                      size={17}
                      fill={
                        favourites.includes(v.id)
                          ? "currentColor"
                          : "none"
                      }
                    />
                  </button>

                </div>

                <div className="vendor-info">

                  <div className="vendor-title-row">
                    <h3>{v.name}</h3>

                    <span className="rating">
                      <Star
                        size={14}
                        fill="currentColor"
                      />
                      {v.rating}
                    </span>
                  </div>

                  <p className="vendor-type">
                    {v.type}
                  </p>

                  <p className="vendor-location">
                    <MapPin size={14} />
                    {v.location}
                  </p>

                  <div className="vendor-bottom">

                    <span>
                      <Clock size={14} />
                      {v.time}
                    </span>

                    <span>{v.distance}</span>

                    <button
                      onClick={() => setSelected(v)}
                    >
                      View menu
                      <ChevronRight size={15} />
                    </button>

                  </div>

                </div>

              </article>
            ))}

          </div>

          {filtered.length === 0 && (
            <div className="empty-state">
              {showOnlyFavourites
                ? "No favourite vendors saved yet. Tap the heart on a vendor card to save it."
                : "No vendors found. Try another search or category."}
            </div>
          )}

        </section>

        {/* MAP */}

        <section className="map-section" id="map">

          <div className="map-copy">

            <span className="eyebrow">
              FIND FOOD AROUND YOU
            </span>

            <h2>
              Your neighbourhood.
              <br />
              <span>Your food.</span>
            </h2>

            <p>
              Explore sample food vendors on the map.
              Your GPS location can be detected with your permission.
            </p>

            <button
              className="primary-button"
              onClick={locateMe}
              disabled={locationLoading}
            >
              {locationLoading ? (
                <LoaderCircle
                  size={17}
                  className="location-loader"
                />
              ) : (
                <LocateFixed size={17} />
              )}

              {locationLoading
                ? "Detecting..."
                : "Use my location"}
            </button>

            {locationError && (
              <p className="location-error">
                <AlertCircle size={15} />
                {locationError}
              </p>
            )}

            {userPosition && !locationError && (
              <p className="location-success">
                <CheckCircle2 size={15} />
                Your GPS location is detected.
              </p>
            )}

            <div className="map-legend">
              <span className="legend-dot"></span>
              Sample vendor locations
            </div>

            {userPosition && (
              <div className="map-legend">
                <span className="user-legend-dot"></span>
                Your current location
              </div>
            )}

          </div>

          <div className="map-frame">

            <MapContainer
              center={position}
              zoom={13}
              scrollWheelZoom={false}
            >

              <MapFocus position={position} />

              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />

              {/* SAMPLE VENDOR MARKERS */}

              {vendors.map(v => (
                <Marker
                  key={v.id}
                  position={[v.lat, v.lng]}
                  icon={markerIcon}
                >
                  <Popup>
                    <b>{v.name}</b>
                    <br />
                    {v.type}
                    <br />
                    {v.location}
                    <br />

                    <button
                      onClick={() => setSelected(v)}
                    >
                      View menu
                    </button>
                  </Popup>
                </Marker>
              ))}

              {/* USER GPS MARKER */}

              {userPosition && (
                <>
                  <CircleMarker
                    center={userPosition}
                    radius={12}
                    pathOptions={{
                      color: "#ffffff",
                      fillColor: "#2583ff",
                      fillOpacity: 0.2,
                      weight: 2
                    }}
                  />

                  <Marker
                    position={userPosition}
                    icon={userMarkerIcon}
                  >
                    <Popup>
                      <b>Your current location</b>
                      <br />
                      {locationText}
                    </Popup>
                  </Marker>
                </>
              )}

            </MapContainer>

          </div>

        </section>

        {/* HOW IT WORKS */}

        <section className="how-section" id="how">

          <div className="section-heading centered">

            <div>
              <span className="eyebrow">
                SIMPLE AS 1, 2, 3
              </span>

              <h2>
                Food made <span>easy.</span>
              </h2>

              <p>
                Your favourite local food is just a few steps away.
              </p>
            </div>

          </div>

          <div className="steps-grid">

            <div className="step-card">
              <span>01</span>
              <div className="step-icon">📍</div>
              <h3>Find nearby</h3>
              <p>
                Discover food stalls around your neighbourhood.
              </p>
            </div>

            <div className="step-card">
              <span>02</span>
              <div className="step-icon">🥞</div>
              <h3>Choose your food</h3>
              <p>
                Explore menus, compare prices and add your favourites.
              </p>
            </div>

            <div className="step-card">
              <span>03</span>
              <div className="step-icon">🛍️</div>
              <h3>Order & enjoy</h3>
              <p>
                Place a demo order and plan your pickup.
              </p>
            </div>

          </div>

        </section>

        {/* SELLER BANNER */}

        <section className="seller-banner">

          <div>
            <span className="eyebrow">
              ARE YOU A FOOD VENDOR?
            </span>

            <h2>
              Apna business <span>online lao!</span>
            </h2>

            <p>
              Join NASTA NOW and help more customers discover your food.
            </p>
          </div>

          <Link
            to="/vendor/signup"
            className="seller-button"
          >
            <Store size={18} />
            Become a seller
            <ChevronRight size={17} />
          </Link>

        </section>

      </main>

      {/* FOOTER */}

      <footer className="footer">

        <a
          className="brand"
          href="#"
          onClick={e => {
            e.preventDefault();
            window.scrollTo({
              top: 0,
              behavior: "smooth"
            });
          }}
        >
          <span className="brand-icon">🍳</span>

          <span>
            NASTA<span className="brand-green">NOW</span>
            <small>
              {timeInfo.greeting.toUpperCase()} · NASTA NOW
            </small>
          </span>
        </a>

        <p>
          Made for local food lovers and neighbourhood vendors.
        </p>

        <span>
          © 2026 NASTA NOW · Demo marketplace
        </span>

      </footer>

      {/* MORE OPTIONS */}

      {moreOpen && (
        <div
          className="overlay more-overlay"
          onClick={closeMore}
        >
          <div
            className="modal more-modal"
            onClick={e => e.stopPropagation()}
          >

            <div className="more-modal-header">

              <div>
                <span className="eyebrow">
                  NASTA NOW MENU
                </span>

                <h2>More Options</h2>

                <p>
                  Explore everything in one place.
                </p>
              </div>

              <button
                className="close-button"
                onClick={closeMore}
              >
                <X />
              </button>

            </div>

            <div className="more-options-grid">

              <button
                className="more-option-item"
                onClick={() => scrollToSection("explore")}
              >
                <span>🍽️</span>
                <div>
                  <b>Explore</b>
                  <small>Discover local food</small>
                </div>
                <ChevronRight />
              </button>

              <button
                className="more-option-item"
                onClick={() => scrollToSection("map")}
              >
                <span>📍</span>
                <div>
                  <b>Nearby Vendors</b>
                  <small>Find food around you</small>
                </div>
                <ChevronRight />
              </button>

              <button
                className="more-option-item"
                onClick={() => scrollToSection("how")}
              >
                <span>💡</span>
                <div>
                  <b>How it Works</b>
                  <small>Learn how NASTA NOW works</small>
                </div>
                <ChevronRight />
              </button>

              <button
                className="more-option-item"
                onClick={showFavourites}
              >
                <span>❤️</span>
                <div>
                  <b>My Favourites</b>
                  <small>
                    {favourites.length} saved vendors
                  </small>
                </div>
                <ChevronRight />
              </button>

              <button
                className="more-option-item"
                onClick={() => showComingSoon("My Orders")}
              >
                <span>🛍️</span>
                <div>
                  <b>My Orders</b>
                  <small>View your order history</small>
                </div>
                <ChevronRight />
              </button>

              <Link
                to="/vendor/signup"
                className="more-option-item"
                onClick={closeMore}
              >
                <span>🏪</span>
                <div>
                  <b>Become a Seller</b>
                  <small>Register your food business</small>
                </div>
                <ChevronRight />
              </Link>

              <button
                className="more-option-item"
                onClick={() => showComingSoon("About Us")}
              >
                <span>ℹ️</span>
                <div>
                  <b>About Us</b>
                  <small>Know more about our platform</small>
                </div>
                <ChevronRight />
              </button>

              <button
                className="more-option-item"
                onClick={() => showComingSoon("Contact Us")}
              >
                <span>📞</span>
                <div>
                  <b>Contact Us</b>
                  <small>Get in touch with us</small>
                </div>
                <ChevronRight />
              </button>

              <button
                className="more-option-item"
                onClick={() => showComingSoon("Help & Support")}
              >
                <span>🎧</span>
                <div>
                  <b>Help & Support</b>
                  <small>Get assistance</small>
                </div>
                <ChevronRight />
              </button>

            </div>
          </div>
        </div>
      )}

      {/* FOOD MENU */}

      {selected && (
        <div
          className="overlay"
          onClick={() => setSelected(null)}
        >
          <div
            className="modal menu-modal"
            onClick={e => e.stopPropagation()}
          >

            <button
              className="close-button"
              onClick={() => setSelected(null)}
            >
              <X />
            </button>

            <img
              className="modal-cover"
              src={selected.image}
              alt={selected.name}
            />

            <div className="modal-content">

              <span className="eyebrow">
                {selected.type}
              </span>

              <h2>{selected.name}</h2>

              <p className="vendor-location">
                <MapPin size={15} />
                {selected.location}
              </p>

              <div className="menu-list">

                {selected.items.map(item => (
                  <div
                    className="menu-item"
                    key={item.id}
                  >

                    <img
                      src={item.image}
                      alt={item.name}
                    />

                    <div className="menu-item-info">
                      <b>{item.name}</b>
                      <strong>₹{item.price}</strong>
                    </div>

                    <button
                      className="add-button"
                      onClick={() => addToCart(item, selected)}
                    >
                      <Plus size={17} />
                      Add
                    </button>

                  </div>
                ))}

              </div>

              <button
                className="primary-button full-button"
                onClick={() => {
                  setSelected(null);
                  setCartOpen(true);
                }}
              >
                <ShoppingCart size={18} />
                View cart ({cartCount})
              </button>

            </div>
          </div>
        </div>
      )}

      {/* CART */}

      {cartOpen && (
        <div
          className="overlay"
          onClick={() => setCartOpen(false)}
        >
          <div
            className="modal cart-modal"
            onClick={e => e.stopPropagation()}
          >

            <div className="cart-header">

              <h2>
                <ShoppingBag />
                Your cart
              </h2>

              <button
                className="close-button"
                onClick={() => setCartOpen(false)}
              >
                <X />
              </button>

            </div>

            {cart.length === 0 ? (
              <div className="empty-cart">

                <span>🛍️</span>

                <h3>Your cart is empty</h3>

                <p>
                  Add something tasty from a vendor menu.
                </p>

                <button
                  className="primary-button"
                  onClick={() => setCartOpen(false)}
                >
                  Explore food
                </button>

              </div>
            ) : (
              <>

                <div className="cart-items">

                  {cart.map(item => (
                    <div
                      className="cart-item"
                      key={item.id}
                    >

                      <div>
                        <b>{item.name}</b>
                        <small>{item.vendorName}</small>
                        <strong>
                          ₹{item.price * item.qty}
                        </strong>
                      </div>

                      <div className="qty-control">

                        <button
                          onClick={() =>
                            changeQty(item.id, -1)
                          }
                        >
                          <Minus size={14} />
                        </button>

                        <b>{item.qty}</b>

                        <button
                          onClick={() =>
                            changeQty(item.id, 1)
                          }
                        >
                          <Plus size={14} />
                        </button>

                      </div>

                    </div>
                  ))}

                </div>

                <div className="cart-total">
                  <span>Total</span>
                  <strong>₹{total}</strong>
                </div>

                <input
                  className="customer-input"
                  placeholder="Enter your name"
                  value={customerName}
                  onChange={e =>
                    setCustomerName(e.target.value)
                  }
                />

                <button
                  className="primary-button full-button"
                  onClick={placeDemoOrder}
                >
                  Place demo order · ₹{total}
                </button>

                <p className="demo-note">
                  Demo only — no payment or real order is processed.
                </p>

              </>
            )}

            {orderMessage && (
              <p className="success-message">
                {orderMessage}
              </p>
            )}

          </div>
        </div>
      )}

      {/* MOBILE MENU */}

      {vendorOpen && (
        <div
          className="overlay"
          onClick={() => setVendorOpen(false)}
        >
          <div
            className="modal seller-modal"
            onClick={e => e.stopPropagation()}
          >

            <button
              className="close-button"
              onClick={() => setVendorOpen(false)}
            >
              <X />
            </button>

            <div className="step-icon">🍳</div>

            <span className="eyebrow">
              {timeInfo.greeting.toUpperCase()}
            </span>

            <h2>NASTA NOW Menu</h2>

            <p>
              Choose an option to continue.
            </p>

            <button
              className="primary-button full-button"
              onClick={() => {
                setVendorOpen(false);
                setMoreOpen(true);
              }}
            >
              <MoreHorizontal size={18} />
              MORE OPTIONS
            </button>

            <Link
              to="/customer/login"
              className="primary-button full-button"
              onClick={() => setVendorOpen(false)}
            >
              Customer Login
            </Link>

            <Link
              to="/customer/signup"
              className="primary-button full-button"
              onClick={() => setVendorOpen(false)}
            >
              Customer Sign Up
            </Link>

            <Link
              to="/vendor/login"
              className="seller-button"
              onClick={() => setVendorOpen(false)}
            >
              <Store size={18} />
              Vendor Login
            </Link>

            <Link
              to="/vendor/signup"
              className="seller-button"
              onClick={() => setVendorOpen(false)}
            >
              <Store size={18} />
              Become a Seller
            </Link>

          </div>
        </div>
      )}

    </div>
  );
}
