import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ShoppingCart, Search, Trash2, Plus, Minus, X, CheckCircle, Loader2, Star, Filter } from "lucide-react";
import { endpoints } from "../utils/api";
import { toast } from "sonner";

// Load Razorpay script
const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

const Shop = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filter & Sort state
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sortBy, setSortBy] = useState("default"); // default, price-low, price-high, rating

  // Cart state
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Checkout state
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [checkoutSuccess, setCheckoutSuccess] = useState(false);
  const [orderId, setOrderId] = useState("");
  const [checkoutForm, setCheckoutForm] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
  });

  const CATEGORIES = ["All", "Rudraksh", "Malas", "Gemstones", "Yantras & Idols"];

  // Fetch products from backend
  useEffect(() => {
    fetchProducts();
    // Load cart from localStorage
    const savedCart = localStorage.getItem("temple_shop_cart");
    if (savedCart) {
      try {
        setCart(JSON.parse(savedCart));
      } catch (e) {
        console.error("Failed to parse cart:", e);
      }
    }
  }, []);

  // Save cart to localStorage
  useEffect(() => {
    localStorage.setItem("temple_shop_cart", JSON.stringify(cart));
  }, [cart]);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await endpoints.getProducts();
      if (res.data && res.data.products) {
        setProducts(res.data.products);
      }
    } catch (err) {
      console.error("Error fetching products:", err);
      setError("Failed to load spiritual shop items. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Cart helper functions
  const addToCart = (product) => {
    setCart((prevCart) => {
      const existing = prevCart.find((item) => item.id === product.id);
      if (existing) {
        toast.info(`Increased quantity of ${product.name} in cart`);
        return prevCart.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      toast.success(`Added ${product.name} to cart`);
      return [...prevCart, { ...product, quantity: 1 }];
    });
    setIsCartOpen(true);
  };

  const updateQuantity = (id, delta) => {
    setCart((prevCart) =>
      prevCart
        .map((item) => {
          if (item.id === id) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean)
    );
  };

  const removeFromCart = (id, name) => {
    setCart((prevCart) => prevCart.filter((item) => item.id !== id));
    toast.error(`Removed ${name} from cart`);
  };

  const clearCart = () => {
    setCart([]);
  };

  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);
  const cartSubtotal = cart.reduce((total, item) => total + item.price * item.quantity, 0);

  // Form handlers
  const handleInputChange = (e) => {
    if (e.target.name === "phone") {
      const value = e.target.value.replace(/\D/g, "").slice(0, 10);
      setCheckoutForm({ ...checkoutForm, phone: value });
    } else {
      setCheckoutForm({ ...checkoutForm, [e.target.name]: e.target.value });
    }
  };

  const handleCheckoutSubmit = async (e) => {
    e.preventDefault();
    if (checkoutForm.phone.length !== 10) {
      toast.error("Mobile number must be exactly 10 digits.");
      return;
    }
    setIsProcessing(true);

    try {
      // Create backend order
      const orderData = {
        name: checkoutForm.name,
        email: checkoutForm.email,
        phone: checkoutForm.phone,
        address: checkoutForm.address,
        city: checkoutForm.city,
        state: checkoutForm.state,
        pincode: checkoutForm.pincode,
        items: cart.map((item) => ({
          id: item.id,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
        })),
        amount: cartSubtotal,
      };

      const response = await endpoints.createShopOrder(orderData);
      
      if (response.data.status !== "success") {
        throw new Error("Failed to create order");
      }

      const { order_id, amount, is_mock } = response.data;

      // Check if order is mock/simulation mode
      if (is_mock) {
        toast.info("Development Mode: Simulating payment verification...");
        try {
          await endpoints.verifyShopPayment({
            razorpay_order_id: order_id,
            razorpay_payment_id: `pay_mock_${Math.random().toString(36).substring(2, 11)}`,
            razorpay_signature: `sig_mock_${Math.random().toString(36).substring(2, 11)}`,
          });
          toast.success("Order Placed Successfully! Jai Maa Kali.");
          setCheckoutSuccess(true);
          setOrderId(order_id);
          clearCart();
        } catch (err) {
          toast.error("Failed to verify mock payment. Please try again.");
        } finally {
          setIsProcessing(false);
        }
        return;
      }

      // Load Razorpay Script
      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded) {
        toast.error("Razorpay SDK failed to load. Please check your internet connection.");
        setIsProcessing(false);
        return;
      }

      // Open Razorpay options
      const options = {
        key: process.env.REACT_APP_RAZORPAY_KEY_ID || "rzp_test_dummy",
        amount: amount,
        currency: "INR",
        name: "Jassowala Dham",
        description: "Spiritual Shop Checkout",
        order_id: order_id,
        handler: async function (response) {
          setIsProcessing(true);
          try {
            await endpoints.verifyShopPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            toast.success("Order Placed Successfully! Jai Maa Kali.");
            setCheckoutSuccess(true);
            setOrderId(response.razorpay_order_id);
            clearCart();
          } catch (error) {
            toast.error("Payment verification failed. Please contact support.");
          } finally {
            setIsProcessing(false);
          }
        },
        prefill: {
          name: checkoutForm.name,
          email: checkoutForm.email,
          contact: checkoutForm.phone,
        },
        theme: {
          color: "#C9933A",
        },
      };

      const paymentObject = new window.Razorpay(options);
      paymentObject.open();
      setIsProcessing(false);

    } catch (err) {
      toast.error("Payment initiation failed. Please try again.");
      setIsProcessing(false);
    }
  };

  // Filter and Sort logic
  const filteredProducts = products.filter((p) => {
    const matchesCategory = selectedCategory === "All" || p.category === selectedCategory;
    const matchesSearch =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortBy === "price-low") return a.price - b.price;
    if (sortBy === "price-high") return b.price - a.price;
    if (sortBy === "rating") return b.rating - a.rating;
    return 0; // Default
  });

  const fadeUpVariant = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.8, ease: "easeOut" },
    },
  };

  return (
    <div className="bg-void pt-20 text-lotus min-h-screen font-body relative overflow-hidden">
      {/* Background Decorative Graphic */}
      <div className="absolute inset-0 flex items-center justify-center opacity-[0.02] pointer-events-none select-none">
        <img
          src="https://static.prod-images.emergentagent.com/jobs/70e453a7-39dd-4246-814e-9436a488585f/images/8624c9095af015d651b45aacab3f2858beb83a90b90752a6037824f12658e819.png"
          alt=""
          className="w-[800px] h-[800px] animate-spin-slow"
        />
      </div>

      {/* Hero Header */}
      <section className="relative py-20 md:py-28 bg-earth/40 border-b border-gold/15 flex items-center justify-center overflow-hidden">
        <div className="relative z-10 text-center px-6 max-w-4xl">
          <p className="font-accent text-gold text-xs sm:text-sm uppercase tracking-[0.2em] mb-4">
            Home / Divine Temple Shop
          </p>
          <h1 className="font-heading text-4xl sm:text-5xl md:text-6xl text-lotus tracking-wider">
            Sacred Temple Shop
          </h1>
          <p className="font-body text-lotus/75 text-base sm:text-lg md:text-xl mt-4 leading-relaxed max-w-2xl mx-auto">
            Authentic divine products, energised with powerful Vedic rituals and mantras at Jassowala Dham Peeth.
          </p>
        </div>
      </section>

      {/* Shop Catalog Controls */}
      <section className="py-8 px-4 sm:px-6 md:px-12 lg:px-24 bg-earth/25 border-b border-gold/10">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row gap-6 items-center justify-between">
          {/* Categories */}
          <div className="flex flex-wrap gap-2.5 justify-center md:justify-start w-full md:w-auto">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 text-xs uppercase tracking-widest font-accent rounded-sm transition-all duration-300 ${
                  selectedCategory === cat
                    ? "bg-gold text-void font-bold shadow-[0_0_12px_rgba(201,147,58,0.2)]"
                    : "bg-void/45 border border-gold/20 text-gold/75 hover:border-gold hover:text-gold"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Search and Sort */}
          <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto items-stretch sm:items-center">
            {/* Search Input */}
            <div className="relative flex-grow sm:flex-grow-0">
              <input
                type="text"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full sm:w-64 bg-void border border-gold/25 focus:border-gold focus:ring-1 focus:ring-gold text-lotus rounded-sm pl-4 pr-10 py-2.5 transition-all text-sm font-body"
              />
              <Search size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-gold/50" />
            </div>

            {/* Sort Select */}
            <div className="relative">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full sm:w-48 bg-void border border-gold/25 focus:border-gold focus:ring-1 focus:ring-gold text-lotus rounded-sm px-3 py-2.5 text-sm font-body cursor-pointer appearance-none"
              >
                <option value="default">Sort: Recommended</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="rating">Rating: Highest First</option>
              </select>
              <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gold/60">
                <ChevronDownIcon />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Product Catalog Grid */}
      <section className="py-16 px-4 sm:px-6 md:px-12 lg:px-24">
        <div className="max-w-7xl mx-auto">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {Array.from({ length: 8 }).map((_, idx) => (
                <div key={idx} className="bg-earth/40 border border-gold/15 rounded-sm p-4 animate-pulse space-y-4">
                  <div className="w-full h-48 bg-void/50 rounded-sm"></div>
                  <div className="h-5 bg-void/50 rounded w-3/4"></div>
                  <div className="h-4 bg-void/50 rounded w-1/2"></div>
                  <div className="h-10 bg-void/50 rounded-sm"></div>
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="text-center py-16 bg-earth/20 border border-gold/10 rounded-sm">
              <p className="text-crimson text-lg font-bold">{error}</p>
              <button
                onClick={fetchProducts}
                className="mt-4 px-6 py-2.5 bg-earth hover:bg-earth/80 text-gold border border-gold/30 rounded-sm font-accent text-xs uppercase tracking-wider"
              >
                Retry
              </button>
            </div>
          ) : sortedProducts.length === 0 ? (
            <div className="text-center py-20 bg-earth/20 border border-gold/10 rounded-sm">
              <p className="text-lotus/60 text-lg">No products found matching your criteria.</p>
              <button
                onClick={() => {
                  setSelectedCategory("All");
                  setSearchQuery("");
                  setSortBy("default");
                }}
                className="mt-4 px-6 py-2 bg-gradient-to-r from-crimson to-[#5A0000] text-lotus border border-gold/20 rounded-sm font-accent text-xs uppercase tracking-wider"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 sm:gap-8">
              {sortedProducts.map((p) => (
                <motion.div
                  key={p.id}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, margin: "-50px" }}
                  variants={fadeUpVariant}
                  className="bg-earth/30 hover:bg-earth/40 border border-gold/15 hover:border-gold/30 rounded-sm overflow-hidden flex flex-col justify-between transition-all duration-300 group shadow-md hover:shadow-[0_0_20px_rgba(201,147,58,0.1)] gold-glow"
                >
                  {/* Image container */}
                  <div className="relative h-52 w-full overflow-hidden bg-void/50 border-b border-gold/10">
                    <img
                      src={p.image_url}
                      alt={p.name}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-108"
                    />
                    <span className="absolute top-2.5 left-2.5 bg-void/85 border border-gold/30 text-gold text-[10px] uppercase font-accent tracking-wider font-semibold px-2.5 py-1 rounded-sm">
                      {p.category}
                    </span>
                  </div>

                  {/* Body details */}
                  <div className="p-5 flex-grow flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-1.5 mb-2">
                        <Star size={13} className="text-gold fill-gold" />
                        <span className="text-gold/90 font-mono text-xs font-semibold">{p.rating}</span>
                      </div>
                      <h3 className="font-heading text-lotus text-base group-hover:text-gold transition-colors duration-300 tracking-wide font-bold line-clamp-1">
                        {p.name}
                      </h3>
                      <p className="font-body text-lotus/60 text-xs mt-2 leading-relaxed line-clamp-3">
                        {p.description}
                      </p>
                    </div>

                    <div className="mt-5 pt-4 border-t border-gold/10">
                      <div className="flex items-center justify-between mb-4">
                        <span className="text-gold-light/95 font-heading text-lg font-bold">
                          ₹{p.price.toLocaleString("en-IN")}
                        </span>
                        <span className="text-[10px] text-emerald-400 font-accent tracking-wider font-bold">
                          ✓ Energised
                        </span>
                      </div>
                      <button
                        onClick={() => addToCart(p)}
                        className="w-full bg-void group-hover:bg-gradient-to-r group-hover:from-crimson group-hover:to-[#5A0000] text-gold group-hover:text-lotus border border-gold/25 group-hover:border-gold/45 hover:shadow-[0_0_12px_rgba(201,147,58,0.15)] transition-all duration-500 rounded-sm py-2.5 uppercase font-accent text-[11px] font-bold tracking-widest cursor-pointer flex items-center justify-center gap-2"
                      >
                        <ShoppingCart size={13} />
                        Add to Cart
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Floating Shopping Cart Trigger */}
      {cartCount > 0 && (
        <button
          onClick={() => setIsCartOpen(true)}
          className="fixed bottom-6 right-6 w-14 h-14 bg-gradient-to-r from-crimson to-[#5A0000] text-lotus rounded-full shadow-2xl border border-gold/50 flex items-center justify-center transition-all duration-300 hover:scale-105 hover:shadow-[0_0_20px_rgba(201,147,58,0.4)] z-40 cursor-pointer"
        >
          <div className="relative">
            <ShoppingCart size={22} />
            <span className="absolute -top-3.5 -right-3.5 w-6 h-6 bg-gold text-void font-mono font-bold text-xs rounded-full flex items-center justify-center border border-void shadow-md">
              {cartCount}
            </span>
          </div>
        </button>
      )}

      {/* Shopping Cart Drawer */}
      <AnimatePresence>
        {isCartOpen && (
          <>
            {/* Backdrop overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsCartOpen(false)}
              className="fixed inset-0 bg-void z-40"
            ></motion.div>

            {/* Slide-out drawer */}
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "tween", duration: 0.35 }}
              className="fixed right-0 top-0 bottom-0 w-full sm:w-[460px] bg-earth border-l border-gold/25 shadow-2xl z-50 p-6 flex flex-col justify-between"
            >
              <div>
                {/* Header */}
                <div className="flex items-center justify-between border-b border-gold/20 pb-4 mb-6">
                  <h2 className="font-heading text-gold text-xl tracking-wider flex items-center gap-2.5">
                    <ShoppingCart size={20} /> Shopping Cart
                  </h2>
                  <button
                    onClick={() => setIsCartOpen(false)}
                    className="text-lotus/60 hover:text-gold transition-colors cursor-pointer"
                  >
                    <X size={20} />
                  </button>
                </div>

                {/* Items list */}
                {cart.length === 0 ? (
                  <div className="text-center py-20 space-y-4">
                    <p className="text-lotus/55">Your cart is empty.</p>
                    <button
                      onClick={() => setIsCartOpen(false)}
                      className="px-6 py-2 border border-gold/30 text-gold hover:text-lotus font-accent text-xs uppercase tracking-wider rounded-sm transition-all"
                    >
                      Start Shopping
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4 max-h-[55vh] overflow-y-auto pr-1">
                    {cart.map((item) => (
                      <div
                        key={item.id}
                        className="flex gap-4 bg-void/50 border border-gold/15 p-3.5 rounded-sm relative group"
                      >
                        <img
                          src={item.image_url}
                          alt={item.name}
                          className="w-16 h-16 object-cover rounded-sm border border-gold/10"
                        />
                        <div className="flex-grow">
                          <h4 className="font-heading text-lotus text-sm font-bold line-clamp-1">
                            {item.name}
                          </h4>
                          <p className="text-gold-light/95 font-mono text-xs font-semibold mt-1">
                            ₹{item.price.toLocaleString("en-IN")}
                          </p>

                          <div className="flex items-center gap-3.5 mt-2.5">
                            <div className="flex items-center border border-gold/30 rounded-sm">
                              <button
                                onClick={() => updateQuantity(item.id, -1)}
                                className="px-2 py-1 hover:bg-gold/10 text-gold text-xs transition-colors"
                              >
                                <Minus size={10} />
                              </button>
                              <span className="px-3 text-xs font-mono font-bold text-lotus">
                                {item.quantity}
                              </span>
                              <button
                                onClick={() => updateQuantity(item.id, 1)}
                                className="px-2 py-1 hover:bg-gold/10 text-gold text-xs transition-colors"
                              >
                                <Plus size={10} />
                              </button>
                            </div>
                            <span className="text-[10px] text-lotus/50 italic">
                              Subtotal: ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                            </span>
                          </div>
                        </div>

                        <button
                          onClick={() => removeFromCart(item.id, item.name)}
                          className="absolute right-3 top-3 text-crimson opacity-60 hover:opacity-100 transition-all cursor-pointer"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Checkout details summary & CTA */}
              {cart.length > 0 && (
                <div className="border-t border-gold/20 pt-6 space-y-4 bg-earth">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-lotus/75">Total Items:</span>
                    <span className="font-mono text-lotus font-bold">{cartCount}</span>
                  </div>
                  <div className="flex items-center justify-between text-base border-b border-gold/10 pb-4">
                    <span className="font-accent text-gold text-sm uppercase tracking-wider font-semibold">
                      Total Dakshina (Price):
                    </span>
                    <span className="font-heading text-gold-light text-xl font-bold">
                      ₹{cartSubtotal.toLocaleString("en-IN")}
                    </span>
                  </div>
                  <button
                    onClick={() => {
                      setIsCartOpen(false);
                      setIsCheckoutOpen(true);
                    }}
                    className="w-full bg-gradient-to-r from-crimson to-[#5A0000] text-lotus border border-gold/30 hover:shadow-[0_0_15px_rgba(201,147,58,0.3)] transition-all duration-300 rounded-sm py-3.5 uppercase tracking-widest font-accent text-xs font-bold cursor-pointer flex items-center justify-center gap-2"
                  >
                    Proceed to Checkout
                  </button>
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Checkout Modal & Payment Simulation */}
      <AnimatePresence>
        {isCheckoutOpen && (
          <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.75 }}
              exit={{ opacity: 0 }}
              onClick={() => {
                if (!isProcessing && !checkoutSuccess) setIsCheckoutOpen(false);
              }}
              className="fixed inset-0 bg-void/90 backdrop-blur-sm"
            ></motion.div>

            {/* Modal Body */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="relative w-full max-w-lg bg-earth border border-gold/25 border-t-4 border-t-gold/75 rounded-sm p-6 md:p-8 shadow-2xl z-55 overflow-hidden gold-glow"
            >
              {isProcessing ? (
                <div className="flex flex-col items-center justify-center py-16 space-y-6 text-center">
                  <Loader2 size={50} className="text-gold animate-spin" />
                  <div className="space-y-2">
                    <h3 className="font-heading text-xl text-gold">Verifying Divine Order...</h3>
                    <p className="font-body text-lotus/70 text-sm max-w-xs">
                      Connecting to gateway. Please do not close this window or refresh.
                    </p>
                  </div>
                </div>
              ) : checkoutSuccess ? (
                <div className="text-center py-10 space-y-6">
                  <CheckCircle size={64} className="text-emerald-400 mx-auto" />
                  <div className="space-y-2">
                    <h3 className="font-heading text-2xl text-lotus">Order Placed Successfully!</h3>
                    <p className="font-mono text-xs text-gold">Order ID: {orderId}</p>
                    <p className="font-body text-lotus/75 text-sm max-w-sm mx-auto leading-relaxed mt-4">
                      Thank you for your order. Your items have been sanctified and will be dispatched within 2-3 business days. A confirmation receipt has been sent to your email.
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setIsCheckoutOpen(false);
                      setCheckoutSuccess(false);
                    }}
                    className="px-8 py-3 bg-gradient-to-r from-crimson to-[#5A0000] text-lotus border border-gold/30 font-accent text-xs uppercase tracking-widest rounded-sm cursor-pointer hover:shadow-[0_0_12px_rgba(201,147,58,0.25)] transition-all duration-300"
                  >
                    Done
                  </button>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Header */}
                  <div className="flex items-center justify-between border-b border-gold/15 pb-4">
                    <h3 className="font-heading text-xl text-lotus tracking-wider">
                      Shipping & Dakshina details
                    </h3>
                    <button
                      onClick={() => setIsCheckoutOpen(false)}
                      className="text-lotus/60 hover:text-gold transition-colors cursor-pointer"
                    >
                      <X size={18} />
                    </button>
                  </div>

                  {/* Form */}
                  <form onSubmit={handleCheckoutSubmit} className="space-y-4">
                    <div>
                      <label className="block font-accent text-lotus/70 text-[10px] uppercase tracking-widest mb-1.5">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        name="name"
                        required
                        value={checkoutForm.name}
                        onChange={handleInputChange}
                        className="w-full bg-void border border-gold/25 focus:border-gold focus:ring-1 focus:ring-gold text-lotus rounded-sm px-3.5 py-2.5 text-xs font-body"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block font-accent text-lotus/70 text-[10px] uppercase tracking-widest mb-1.5">
                          Email *
                        </label>
                        <input
                          type="email"
                          name="email"
                          required
                          value={checkoutForm.email}
                          onChange={handleInputChange}
                          className="w-full bg-void border border-gold/25 focus:border-gold focus:ring-1 focus:ring-gold text-lotus rounded-sm px-3.5 py-2.5 text-xs font-body"
                        />
                      </div>
                      <div>
                        <label className="block font-accent text-lotus/70 text-[10px] uppercase tracking-widest mb-1.5">
                          Phone *
                        </label>
                        <input
                          type="tel"
                          name="phone"
                          required
                          value={checkoutForm.phone}
                          onChange={handleInputChange}
                          className="w-full bg-void border border-gold/25 focus:border-gold focus:ring-1 focus:ring-gold text-lotus rounded-sm px-3.5 py-2.5 text-xs font-body"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block font-accent text-lotus/70 text-[10px] uppercase tracking-widest mb-1.5">
                        Shipping Address *
                      </label>
                      <textarea
                        name="address"
                        required
                        rows={2}
                        value={checkoutForm.address}
                        onChange={handleInputChange}
                        className="w-full bg-void border border-gold/25 focus:border-gold focus:ring-1 focus:ring-gold text-lotus rounded-sm px-3.5 py-2.5 text-xs font-body resize-none"
                      />
                    </div>

                    <div className="grid grid-cols-3 gap-3">
                      <div className="col-span-1">
                        <label className="block font-accent text-lotus/70 text-[10px] uppercase tracking-widest mb-1.5">
                          City *
                        </label>
                        <input
                          type="text"
                          name="city"
                          required
                          value={checkoutForm.city}
                          onChange={handleInputChange}
                          className="w-full bg-void border border-gold/25 focus:border-gold focus:ring-1 focus:ring-gold text-lotus rounded-sm px-3.5 py-2.5 text-xs font-body"
                        />
                      </div>
                      <div className="col-span-1">
                        <label className="block font-accent text-lotus/70 text-[10px] uppercase tracking-widest mb-1.5">
                          State *
                        </label>
                        <input
                          type="text"
                          name="state"
                          required
                          value={checkoutForm.state}
                          onChange={handleInputChange}
                          className="w-full bg-void border border-gold/25 focus:border-gold focus:ring-1 focus:ring-gold text-lotus rounded-sm px-3.5 py-2.5 text-xs font-body"
                        />
                      </div>
                      <div className="col-span-1">
                        <label className="block font-accent text-lotus/70 text-[10px] uppercase tracking-widest mb-1.5">
                          Pincode *
                        </label>
                        <input
                          type="text"
                          name="pincode"
                          required
                          value={checkoutForm.pincode}
                          onChange={handleInputChange}
                          className="w-full bg-void border border-gold/25 focus:border-gold focus:ring-1 focus:ring-gold text-lotus rounded-sm px-3.5 py-2.5 text-xs font-body"
                        />
                      </div>
                    </div>

                    {/* Order summary */}
                    <div className="bg-void/45 border border-gold/15 p-4 rounded-sm mt-6">
                      <div className="flex justify-between items-center text-xs font-body text-lotus/75 mb-2">
                        <span>Items Subtotal:</span>
                        <span>₹{cartSubtotal.toLocaleString("en-IN")}</span>
                      </div>
                      <div className="flex justify-between items-center text-xs font-body text-lotus/75 mb-3">
                        <span>Shipping / Delivery:</span>
                        <span className="text-emerald-400">FREE</span>
                      </div>
                      <div className="flex justify-between items-center border-t border-gold/15 pt-3">
                        <span className="font-accent text-gold text-[10px] uppercase tracking-widest font-bold">
                          Amount Payable:
                        </span>
                        <span className="font-heading text-gold-light text-base font-bold">
                          ₹{cartSubtotal.toLocaleString("en-IN")}
                        </span>
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-gradient-to-r from-crimson to-[#5A0000] text-lotus border border-gold/30 hover:shadow-[0_0_15px_rgba(201,147,58,0.3)] transition-all duration-300 rounded-sm py-3.5 uppercase font-accent text-xs font-bold tracking-widest cursor-pointer mt-4 flex items-center justify-center gap-2"
                    >
                      Pay Dakshina & Place Order (₹{cartSubtotal.toLocaleString("en-IN")})
                    </button>
                  </form>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

// Chevron down inline component for select dropdown
const ChevronDownIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="m6 9 6 6 6-6" />
  </svg>
);

export default Shop;
