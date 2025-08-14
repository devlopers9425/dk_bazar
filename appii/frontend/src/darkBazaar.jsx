import { useState, useEffect, useRef, useMemo } from "react";
import { QRCodeCanvas } from "qrcode.react";
import {
  FaCreditCard,
  FaBitcoin,
  FaPaypal,
  FaApple,
  FaShoppingCart,
  FaStore,
  FaEnvelope,
  FaUser,
  FaMinus,
  FaPlus,
  FaTrash,
} from "react-icons/fa";
import { SiGooglepay } from "react-icons/si";

export default function DarkBazaar() {
  // --------- UI / Nav ---------
  const [menuOpen, setMenuOpen] = useState(false);
  const [modal, setModal] = useState(null); // "authProfile" | "payment" | null
  const [isShowing, setIsShowing] = useState(false);

  // --------- Catalog / Filters (kept minimal here) ---------
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");

  // --------- Auth / Profile ---------
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [authMode, setAuthMode] = useState("login"); // "login" | "signup"

  // --------- Cart ---------
  const [cart, setCart] = useState([]); // [{id, name, price, category, img, qty}]
  const cartCount = useMemo(
    () => cart.reduce((sum, it) => sum + it.qty, 0),
    [cart]
  );
  const cartSubtotal = useMemo(
    () => cart.reduce((sum, it) => sum + it.price * it.qty, 0),
    [cart]
  );

  // --------- Payment ---------
  const [selectedProduct, setSelectedProduct] = useState(null); // single-item checkout
  const [paymentMethod, setPaymentMethod] = useState("card");
  const [cryptoType, setCryptoType] = useState("btc");
  const [copied, setCopied] = useState(false);

  // Payment session timer (e.g., 10 minutes = 600s)
  const [secondsLeft, setSecondsLeft] = useState(600);
  const [sessionKey, setSessionKey] = useState(0); // bump to reset timer

  // --------- Card payment state + validation ---------
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");
  const [cardErrors, setCardErrors] = useState({});

  // --------- Modal focus mgmt ---------
  const modalRef = useRef(null);
  const previouslyFocused = useRef(null);

  // --------- Data ---------
  const cryptoAddresses = {
    btc: "1BoatSLRHtKNngkdXEeobR76b53LETtpyT",
    eth: "0xAb5801a7D398351b8bE11C439e05C5B3259aeC9B",
    usdt: "TXG3pXQgQzZq3gmEYyHcuEGoP3bKPrs8vF",
  };

  const products = [
    {
      id: "p1",
      name: "Mystic Artifact",
      price: 199.99,
      category: "artifact",
      img: "https://via.placeholder.com/200x150",
    },
    {
      id: "p2",
      name: "Cursed Amulet",
      price: 89.99,
      category: "artifact",
      img: "https://via.placeholder.com/200x150",
    },
    {
      id: "p3",
      name: "Dark Grimoire",
      price: 299.99,
      category: "artifact",
      img: "https://via.placeholder.com/200x150",
    },
    {
      id: "p4",
      name: "Mystic Mirror",
      price: 99.99,
      category: "magick",
      img: "https://via.placeholder.com/200x150",
    },
    {
      id: "p5",
      name: "Encrypted Phone",
      price: 349.99,
      category: "electronics",
      img: "https://via.placeholder.com/200x150",
    },
    {
      id: "p6",
      name: "Untraceable USB",
      price: 49.99,
      category: "storage",
      img: "https://via.placeholder.com/200x150",
    },
  ];

  const filteredProducts = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) &&
      (!category || p.category === category)
  );

  // --------- Styles ---------
  const buttonClass =
    "bg-red-600 text-black px-4 py-2 hover:bg-red-800 transition disabled:opacity-50 disabled:cursor-not-allowed";
  const inputClass = "p-2 border border-red-900 bg-black text-white rounded";

  const formatCurrency = (n) =>
    n.toLocaleString("en-US", { style: "currency", currency: "USD" });

  // --------- Drawer Menu Items ---------
  const menuItems = [
    {
      label: "Buy",
      icon: <FaShoppingCart />,
      onClick: () =>
        document.getElementById("buy")?.scrollIntoView({ behavior: "smooth" }),
    },
    {
      label: "Sell",
      icon: <FaStore />,
      onClick: () =>
        document.getElementById("sell")?.scrollIntoView({ behavior: "smooth" }),
    },
    {
      label: "Contact",
      icon: <FaEnvelope />,
      onClick: () =>
        document
          .getElementById("contact")
          ?.scrollIntoView({ behavior: "smooth" }),
    },
    {
      label: "Profile",
      icon: <FaUser />,
      onClick: () => openModal("authProfile"),
    },
  ];

  // --------- Helpers ---------
  const openModal = (type, opts = {}) => {
    previouslyFocused.current = document.activeElement;
    // When opening payment, set selectedProduct or cart checkout
    if (type === "payment") {
      if (opts.product) {
        setSelectedProduct(opts.product);
      } else if (opts.useCart) {
        setSelectedProduct({
          id: "cart",
          name: `Cart Total (${cartCount} ${cartCount === 1 ? "item" : "items"})`,
          price: cartSubtotal,
        });
      }
      // reset session timer
      setSessionKey((k) => k + 1);
      setSecondsLeft(600);
      setPaymentMethod("card");
      setCryptoType("btc");
      // reset card form
      setCardNumber("");
      setExpiry("");
      setCvv("");
      setCardErrors({});
    }
    setModal(type);
    setTimeout(() => setIsShowing(true), 10);
  };

  const closeModal = () => {
    setIsShowing(false);
    setTimeout(() => {
      setModal(null);
      if (previouslyFocused.current?.focus) previouslyFocused.current.focus();
    }, 200);
  };

  // Close on ESC
  useEffect(() => {
    function onKeyDown(e) {
      if (!modal || !isShowing) return;
      if (e.key === "Escape") {
        e.preventDefault();
        closeModal();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [modal, isShowing]);

  // --------- Copy helper ---------
  const copyText = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      alert("Copy failed — please copy manually.");
    }
  };

  // --------- QR values ---------
  const getQrValue = (type) => {
    if (type === "btc") return `bitcoin:${cryptoAddresses.btc}`;
    if (type === "eth") return `ethereum:${cryptoAddresses.eth}`;
    if (type === "usdt") return `${cryptoAddresses.usdt}`; // TRC20 raw
    return "";
  };

  // --------- Payment session countdown ---------
  useEffect(() => {
    if (modal !== "payment") return;
    if (secondsLeft <= 0) return;
    const t = setInterval(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearInterval(t);
  }, [modal, secondsLeft, sessionKey]);

  const mmss = useMemo(() => {
    const m = Math.floor(secondsLeft / 60)
      .toString()
      .padStart(2, "0");
    const s = (secondsLeft % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  }, [secondsLeft]);

  const sessionExpired = secondsLeft <= 0;

  const regenerateSession = () => {
    setSessionKey((k) => k + 1);
    setSecondsLeft(600);
  };

  // --------- Card validation ---------
  const isValidCardNumber = (num) => {
    const digits = num.replace(/\D/g, "");
    if (digits.length < 12) return false; // quick floor
    let sum = 0;
    let shouldDouble = false;
    for (let i = digits.length - 1; i >= 0; i--) {
      let digit = parseInt(digits.charAt(i), 10);
      if (shouldDouble) {
        digit *= 2;
        if (digit > 9) digit -= 9;
      }
      sum += digit;
      shouldDouble = !shouldDouble;
    }
    return sum % 10 === 0;
  };

  const isValidExpiry = (exp) => {
    if (!/^\d{2}\/\d{2}$/.test(exp)) return false;
    const [mm, yy] = exp.split("/").map(Number);
    if (mm < 1 || mm > 12) return false;
    const now = new Date();
    // set to last day of the month at 23:59
    const expDate = new Date(2000 + yy, mm, 0, 23, 59, 59);
    return expDate > now;
  };

  const isValidCvv = (code) => /^\d{3,4}$/.test(code);

  const handleCardPayment = () => {
    const errors = {};
    if (!isValidCardNumber(cardNumber)) errors.cardNumber = "Invalid card number";
    if (!isValidExpiry(expiry)) errors.expiry = "Invalid expiry (MM/YY)";
    if (!isValidCvv(cvv)) errors.cvv = "Invalid CVV";
    setCardErrors(errors);
    if (Object.keys(errors).length === 0) {
      alert(
        `Processing card payment for ${
          selectedProduct?.name ?? "order"
        } — ${formatCurrency(selectedProduct?.price || 0)} (demo)`
      );
      // on success:
      if (selectedProduct?.id === "cart") {
        setCart([]);
      }
      closeModal();
    }
  };

  // Input formatting
  const onCardNumberChange = (v) => {
    const digits = v.replace(/\D/g, "").slice(0, 19);
    const withSpaces = digits.replace(/(.{4})/g, "$1 ").trim();
    setCardNumber(withSpaces);
  };
  const onExpiryChange = (v) => {
    const digits = v.replace(/\D/g, "").slice(0, 4);
    const withSlash = digits.length >= 3 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
    setExpiry(withSlash);
  };
  const onCvvChange = (v) => {
    setCvv(v.replace(/\D/g, "").slice(0, 4));
  };

  // --------- Cart logic ---------
  const addToCart = (p) => {
    setCart((prev) => {
      const idx = prev.findIndex((it) => it.id === p.id);
      if (idx >= 0) {
        const clone = [...prev];
        clone[idx] = { ...clone[idx], qty: clone[idx].qty + 1 };
        return clone;
      }
      return [...prev, { ...p, qty: 1 }];
    });
  };

  const removeFromCart = (id) => {
    setCart((prev) => prev.filter((it) => it.id !== id));
  };

  const changeQty = (id, delta) => {
    setCart((prev) =>
      prev
        .map((it) => (it.id === id ? { ...it, qty: Math.max(1, it.qty + delta) } : it))
        .filter((it) => it.qty > 0)
    );
  };

  const startCheckoutSingle = (p) => {
    openModal("payment", { product: p });
  };

  const startCheckoutCart = () => {
    if (cart.length === 0) {
      alert("Your cart is empty.");
      return;
    }
    openModal("payment", { useCart: true });
  };

  // --------- Render ---------
  return (
    <div className="font-mono bg-black text-gray-200 min-h-screen">
      {/* Header */}
      <header className="relative bg-black/90 shadow-lg border-b border-red-900 p-4 sticky top-0 z-30">
        <div className="flex items-center justify-between max-w-6xl mx-auto">
          <h1 className="text-red-600 text-2xl sm:text-4xl">Dark Bazaar</h1>

          {/* Desktop Nav */}
          <nav className="hidden sm:flex sm:items-center sm:gap-2">
            {menuItems.map((tab, idx) => (
              <button
                key={idx}
                onClick={tab.onClick}
                className="flex items-center gap-2 px-4 py-2 border-b-2 border-transparent text-gray-200 hover:border-red-500 hover:text-red-500 transition-all duration-200"
              >
                {tab.icon} {tab.label}
              </button>
            ))}
            {/* Cart Button */}
            <button
              onClick={() =>
                document.getElementById("cart")?.scrollIntoView({ behavior: "smooth" })
              }
              className="relative flex items-center gap-2 px-4 py-2 border-b-2 border-transparent text-gray-200 hover:border-red-500 hover:text-red-500 transition-all duration-200"
            >
              <FaShoppingCart />
              Cart
              {cartCount > 0 && (
                <span className="ml-1 bg-red-600 text-black text-xs px-2 py-0.5 rounded-full">
                  {cartCount}
                </span>
              )}
            </button>
          </nav>

          {/* Mobile: Cart + Burger */}
          <div className="sm:hidden flex items-center gap-3">
            <button
              onClick={() =>
                document.getElementById("cart")?.scrollIntoView({ behavior: "smooth" })
              }
              aria-label="Open cart"
              className="relative w-10 h-10 rounded-lg border border-red-800 text-red-500 bg-black/70 hover:bg-red-900/20 transition-all duration-200"
            >
              <FaShoppingCart className="m-auto" />
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-600 text-black text-xs px-1.5 py-0.5 rounded-full">
                  {cartCount}
                </span>
              )}
            </button>

            <button
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen(!menuOpen)}
              className="flex items-center justify-center w-10 h-10 rounded-lg border border-red-800 text-red-500 bg-black/70 hover:bg-red-900/20 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 focus:ring-offset-black"
            >
              <span className="text-xl font-bold">{menuOpen ? "✕" : "☰"}</span>
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        <div
          className={`fixed inset-0 bg-black/60 z-40 transition-opacity ${
            menuOpen ? "opacity-100" : "opacity-0 pointer-events-none"
          }`}
          onClick={() => setMenuOpen(false)}
        />
        <aside
          className={`fixed top-0 left-0 h-full w-64 bg-black border-r border-red-900 z-50 p-6 transform ${
            menuOpen ? "translate-x-0" : "-translate-x-full"
          } transition-transform duration-300 ease-in-out`}
        >
          <nav className="flex flex-col gap-4">
            {menuItems.map((tab, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setMenuOpen(false);
                  tab.onClick?.();
                }}
                className="flex items-center gap-3 px-3 py-2 rounded-md text-gray-200 hover:bg-red-900/20 hover:text-red-500 transition-all duration-200"
              >
                {tab.icon} {tab.label}
              </button>
            ))}
            <button
              onClick={() => {
                setMenuOpen(false);
                document
                  .getElementById("cart")
                  ?.scrollIntoView({ behavior: "smooth" });
              }}
              className="flex items-center gap-3 px-3 py-2 rounded-md text-gray-200 hover:bg-red-900/20 hover:text-red-500 transition-all duration-200"
            >
              <FaShoppingCart /> Cart{" "}
              {cartCount > 0 && (
                <span className="ml-auto bg-red-600 text-black text-xs px-2 py-0.5 rounded-full">
                  {cartCount}
                </span>
              )}
            </button>
          </nav>
        </aside>
      </header>

      {/* Controls */}
      <section className="max-w-6xl mx-auto p-4 flex flex-col sm:flex-row gap-3 sm:items-end">
        <div className="flex-1">
          <label className="block text-sm mb-1">Search</label>
          <input
            className={`${inputClass} w-full`}
            placeholder="Find items..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div>
          <label className="block text-sm mb-1">Category</label>
          <select
            className={`${inputClass} w-48`}
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="">All</option>
            <option value="artifact">Artifact</option>
            <option value="magick">Magick</option>
            <option value="electronics">Electronics</option>
            <option value="storage">Storage</option>
          </select>
        </div>
      </section>

      {/* Buy Section */}
      <section
        id="buy"
        className="max-w-6xl mx-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 p-4"
      >
        {filteredProducts.map((p) => (
          <div
            key={p.id}
            className="bg-red-950/80 border border-red-900 p-4 rounded shadow-lg flex flex-col"
          >
            <img src={p.img} alt={p.name} className="rounded mb-2" />
            <h3 className="text-red-600 text-xl">{p.name}</h3>
            <p className="text-sm text-gray-400 capitalize">{p.category}</p>
            <p className="mt-1 mb-3">{formatCurrency(p.price)}</p>
            <div className="mt-auto grid grid-cols-2 gap-2">
              <button
                aria-label={`Add ${p.name} to cart`}
                onClick={() => addToCart(p)}
                className={buttonClass}
              >
                Add to Cart
              </button>
              <button
                aria-label={`Buy ${p.name} now`}
                onClick={() =>
                  startCheckoutSingle({ id: p.id, name: p.name, price: p.price })
                }
                className={buttonClass}
              >
                Buy Now
              </button>
            </div>
          </div>
        ))}
      </section>

      {/* Cart Section */}
      <section
        id="cart"
        className="max-w-6xl mx-auto p-4 bg-black/80 border-t border-b border-red-900"
      >
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-red-600 text-2xl">Your Cart</h2>
          <button
            onClick={startCheckoutCart}
            className={buttonClass}
            disabled={cart.length === 0}
          >
            Checkout
          </button>
        </div>

        {cart.length === 0 ? (
          <p className="text-gray-400">Your cart is empty.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-gray-400">
                <tr>
                  <th className="py-2">Item</th>
                  <th className="py-2">Price</th>
                  <th className="py-2">Qty</th>
                  <th className="py-2">Total</th>
                  <th className="py-2"></th>
                </tr>
              </thead>
              <tbody>
                {cart.map((it) => (
                  <tr key={it.id} className="border-t border-red-900/40">
                    <td className="py-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={it.img}
                          alt={it.name}
                          className="w-12 h-9 object-cover rounded"
                        />
                        <div>
                          <div className="text-gray-200">{it.name}</div>
                          <div className="text-xs text-gray-500 capitalize">
                            {it.category}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3">{formatCurrency(it.price)}</td>
                    <td className="py-3">
                      <div className="inline-flex items-center gap-2">
                        <button
                          className="p-1 border border-red-900 rounded hover:bg-red-900/20"
                          onClick={() => changeQty(it.id, -1)}
                        >
                          <FaMinus />
                        </button>
                        <span className="min-w-6 text-center">{it.qty}</span>
                        <button
                          className="p-1 border border-red-900 rounded hover:bg-red-900/20"
                          onClick={() => changeQty(it.id, +1)}
                        >
                          <FaPlus />
                        </button>
                      </div>
                    </td>
                    <td className="py-3">
                      {formatCurrency(it.price * it.qty)}
                    </td>
                    <td className="py-3">
                      <button
                        className="p-2 border border-red-900 rounded hover:bg-red-900/20"
                        onClick={() => removeFromCart(it.id)}
                        aria-label={`Remove ${it.name}`}
                      >
                        <FaTrash />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t border-red-900/60">
                  <td colSpan={3} className="py-3 text-right font-semibold">
                    Subtotal:
                  </td>
                  <td className="py-3 font-semibold">
                    {formatCurrency(cartSubtotal)}
                  </td>
                  <td />
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </section>

      {/* About */}
      <section className="max-w-6xl mx-auto p-6 bg-black/80 border-t border-b border-red-900">
        <h2 className="text-red-600 text-2xl text-center mb-4">About Us</h2>
        <p className="text-center">
          Dark Bazaar is your one-stop shop for all things mysterious and
          magical. Explore our curated collection of dark artifacts, rare items,
          and more.
        </p>
      </section>

      {/* Sell */}
      <section id="sell" className="max-w-6xl mx-auto p-6 grid">
        <div className="bg-red-950/80 border border-red-900 p-4 rounded shadow-lg text-center">
          <h3 className="text-red-600 text-xl">Sell Your Product</h3>
          <p>Submit your item to be listed on Dark Bazaar.</p>
          <button
            onClick={() => alert("Submit form coming soon!")}
            className={buttonClass}
          >
            Submit Item
          </button>
        </div>
      </section>

      {/* Contact */}
      <section
        id="contact"
        className="max-w-6xl mx-auto p-6 bg-black/80 border-t border-b border-red-900"
      >
        <h2 className="text-red-600 text-2xl text-center mb-4">Contact Us</h2>
        <form
          className="max-w-lg mx-auto flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            alert("Message submitted!");
          }}
        >
          <input className={inputClass} placeholder="Your Name" required />
          <input className={inputClass} placeholder="Your Email" type="email" required />
          <textarea className={inputClass} rows="5" placeholder="Your Message" required />
          <button type="submit" className={buttonClass}>
            Send Message
          </button>
        </form>
      </section>

      {/* Footer */}
      <footer className="bg-black/90 text-center border-t border-red-900 p-4 mt-4">
        <p className="text-sm">
          &copy; {new Date().getFullYear()} Dark Bazaar. All rights reserved.
        </p>
      </footer>

      {/* ---------- MODAL (overlay + dialog) ---------- */}
      {modal !== null && (
        <div
          aria-hidden={!isShowing}
          className={`fixed inset-0 z-50 flex items-center justify-center bg-black/80 transition-opacity duration-200 ${
            isShowing ? "opacity-100" : "opacity-0 pointer-events-none"
          }`}
          onClick={() => closeModal()}
        >
          <div
            ref={modalRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
            onClick={(e) => e.stopPropagation()}
            className={`bg-black border border-red-900 p-6 w-full max-w-lg mx-4 sm:mx-0 rounded-lg shadow-lg transform transition-transform duration-200 ${
              isShowing ? "scale-100 opacity-100" : "scale-95 opacity-0"
            }`}
            style={{ maxHeight: "90vh", overflowY: "auto" }}
          >
            <button
              aria-label="Close modal"
              className="absolute top-3 right-4 text-red-600 text-2xl"
              onClick={() => closeModal()}
            >
              &times;
            </button>

            {/* Auth + Profile merged */}
            {modal === "authProfile" && (
              <>
                <h2 id="modal-title" className="text-red-600 text-xl mb-4">
                  {isLoggedIn ? "My Profile" : authMode === "login" ? "Login" : "Sign Up"}
                </h2>

                {!isLoggedIn ? (
                  <>
                    <input className={`${inputClass} w-full mb-2`} placeholder="Username or Email" />
                    {authMode === "signup" && (
                      <input className={`${inputClass} w-full mb-2`} type="email" placeholder="Email" />
                    )}
                    <input className={`${inputClass} w-full mb-2`} type="password" placeholder="Password" />
                    <button
                      onClick={() => {
                        // demo auth
                        setIsLoggedIn(true);
                        alert(`${authMode === "login" ? "Logged in" : "Registered"} (demo)`);
                        closeModal();
                      }}
                      className={buttonClass}
                    >
                      {authMode === "login" ? "Login" : "Register"}
                    </button>
                    <p className="mt-4 text-sm">
                      {authMode === "login" ? "Don't have an account? " : "Already have an account? "}
                      <button
                        onClick={() => setAuthMode(authMode === "login" ? "signup" : "login")}
                        className="text-red-600 underline"
                      >
                        {authMode === "login" ? "Sign Up" : "Login"}
                      </button>
                    </p>
                  </>
                ) : (
                  <>
                    <p>Username: darkuser</p>
                    <p>Email: dark@bazaar.com</p>
                    <div className="mt-4 flex gap-2">
                      <button onClick={() => alert("Edit Profile (demo)")} className={buttonClass}>
                        Edit Profile
                      </button>
                      <button
                        onClick={() => {
                          setIsLoggedIn(false);
                          alert("Logged out (demo)");
                          closeModal();
                        }}
                        className={buttonClass}
                      >
                        Logout
                      </button>
                    </div>
                  </>
                )}
              </>
            )}

            {/* Payment */}
            {modal === "payment" && selectedProduct && (
              <>
                <div className="flex items-center justify-between">
                  <h2 id="modal-title" className="text-red-600 text-xl mb-2">
                    Checkout
                  </h2>
                  <div className="text-sm text-gray-300">
                    Session:{" "}
                    <span className={`${sessionExpired ? "text-red-500" : "text-green-400"} font-mono`}>
                      {mmss}
                    </span>
                  </div>
                </div>
                <p className="mb-1">
                  Item: <strong>{selectedProduct.name}</strong>
                </p>
                <p className="mb-4">Amount: {formatCurrency(selectedProduct.price)}</p>

                {/* Payment method tabs */}
                <div className="flex flex-wrap gap-2 mb-4">
                  <button
                    aria-label="Card"
                    onClick={() => setPaymentMethod("card")}
                    className={`flex items-center gap-2 ${buttonClass} ${
                      paymentMethod === "card" ? "bg-red-800 scale-105 font-semibold" : ""
                    }`}
                  >
                    <FaCreditCard /> <span className="hidden sm:inline">CARD</span>
                  </button>

                  <button
                    aria-label="UPI"
                    onClick={() => setPaymentMethod("upi")}
                    className={`flex items-center gap-2 ${buttonClass} ${
                      paymentMethod === "upi" ? "bg-red-800 scale-105 font-semibold" : ""
                    }`}
                  >
                    UPI
                  </button>

                  <button
                    aria-label="PayPal"
                    onClick={() => setPaymentMethod("paypal")}
                    className={`flex items-center gap-2 ${buttonClass} ${
                      paymentMethod === "paypal" ? "bg-red-800 scale-105 font-semibold" : ""
                    }`}
                  >
                    <FaPaypal /> <span className="hidden sm:inline">PAYPAL</span>
                  </button>

                  <button
                    aria-label="Crypto"
                    onClick={() => setPaymentMethod("crypto")}
                    className={`flex items-center gap-2 ${buttonClass} ${
                      paymentMethod === "crypto" ? "bg-red-800 scale-105 font-semibold" : ""
                    }`}
                  >
                    <FaBitcoin /> <span className="hidden sm:inline">CRYPTO</span>
                  </button>

                  <button
                    aria-label="Google Pay"
                    onClick={() => setPaymentMethod("gpay")}
                    className={`flex items-center gap-2 ${buttonClass} ${
                      paymentMethod === "gpay" ? "bg-red-800 scale-105 font-semibold" : ""
                    }`}
                  >
                    <SiGooglepay /> <span className="hidden sm:inline">GPay</span>
                  </button>

                  <button
                    aria-label="Apple Pay"
                    onClick={() => setPaymentMethod("applepay")}
                    className={`flex items-center gap-2 ${buttonClass} ${
                      paymentMethod === "applepay" ? "bg-red-800 scale-105 font-semibold" : ""
                    }`}
                  >
                    <FaApple /> <span className="hidden sm:inline">APPLE PAY</span>
                  </button>
                </div>

                {/* If session expired */}
                {sessionExpired && (
                  <div className="mb-4 p-3 border border-red-900 rounded text-red-300">
                    Payment session expired. Please regenerate a new session.
                    <div className="mt-2">
                      <button className={buttonClass} onClick={regenerateSession}>
                        Regenerate
                      </button>
                    </div>
                  </div>
                )}

                {/* Card form */}
                {paymentMethod === "card" && (
                  <div className="flex flex-col gap-2">
                    <label className="text-sm text-gray-300">Card Number</label>
                    <input
                      className={inputClass}
                      placeholder="1234 5678 9012 3456"
                      aria-label="Card Number"
                      value={cardNumber}
                      onChange={(e) => onCardNumberChange(e.target.value)}
                      inputMode="numeric"
                    />
                    {cardErrors.cardNumber && (
                      <p className="text-red-500 text-sm">{cardErrors.cardNumber}</p>
                    )}

                    <div className="flex gap-2">
                      <div className="flex-1">
                        <label className="text-sm text-gray-300">Expiry (MM/YY)</label>
                        <input
                          className={`${inputClass} w-full`}
                          placeholder="MM/YY"
                          aria-label="Expiry Date"
                          value={expiry}
                          onChange={(e) => onExpiryChange(e.target.value)}
                          inputMode="numeric"
                        />
                        {cardErrors.expiry && (
                          <p className="text-red-500 text-sm">{cardErrors.expiry}</p>
                        )}
                      </div>
                      <div className="w-28">
                        <label className="text-sm text-gray-300">CVV</label>
                        <input
                          className={`${inputClass} w-full`}
                          placeholder="123"
                          aria-label="CVV"
                          value={cvv}
                          onChange={(e) => onCvvChange(e.target.value)}
                          inputMode="numeric"
                        />
                        {cardErrors.cvv && (
                          <p className="text-red-500 text-sm">{cardErrors.cvv}</p>
                        )}
                      </div>
                    </div>

                    <button
                      className={`${buttonClass} mt-2`}
                      onClick={handleCardPayment}
                      disabled={sessionExpired}
                    >
                      Pay Now
                    </button>
                  </div>
                )}

                {/* UPI */}
                {paymentMethod === "upi" && (
                  <div className="text-center">
                    <p className="mb-2">Scan the QR to pay via UPI</p>
                    <div className="inline-block p-3 border border-red-900 rounded">
                      <QRCodeCanvas
                        value={`upi://pay?pa=darkbazaar@upi&pn=Dark%20Bazaar&am=${selectedProduct.price.toFixed(
                          2
                        )}&cu=INR`}
                        size={160}
                        bgColor="#000000"
                        fgColor="#ffffff" // white QR as requested
                      />
                    </div>
                    <p className="mt-2 text-red-400 break-all">darkbazaar@upi</p>
                    <div className="flex gap-2 mt-2 justify-center">
                      <button
                        aria-label="Copy UPI ID"
                        onClick={() => copyText("darkbazaar@upi")}
                        className={buttonClass}
                        disabled={sessionExpired}
                      >
                        {copied ? "Copied!" : "Copy UPI ID"}
                      </button>
                      <button
                        aria-label="I have paid"
                        onClick={() => {
                          alert("Payment received? (demo)");
                          if (selectedProduct?.id === "cart") setCart([]);
                          closeModal();
                        }}
                        className={buttonClass}
                        disabled={sessionExpired}
                      >
                        I Paid
                      </button>
                    </div>
                  </div>
                )}

                {/* PayPal */}
                {paymentMethod === "paypal" && (
                  <div className="text-center">
                    <p>You will be redirected to PayPal to complete your payment.</p>
                    <button
                      onClick={() => {
                        alert("Redirecting to PayPal (demo)");
                        if (selectedProduct?.id === "cart") setCart([]);
                        closeModal();
                      }}
                      className={`${buttonClass} mt-4`}
                      disabled={sessionExpired}
                    >
                      Proceed to PayPal
                    </button>
                  </div>
                )}

                {/* Crypto */}
                {paymentMethod === "crypto" && (
                  <div className="text-center">
                    <div className="flex gap-2 justify-center mb-4">
                      <button
                        onClick={() => setCryptoType("btc")}
                        className={`${buttonClass} ${
                          cryptoType === "btc" ? "bg-red-800 scale-105 font-semibold" : ""
                        }`}
                        disabled={sessionExpired}
                      >
                        BTC
                      </button>
                      <button
                        onClick={() => setCryptoType("eth")}
                        className={`${buttonClass} ${
                          cryptoType === "eth" ? "bg-red-800 scale-105 font-semibold" : ""
                        }`}
                        disabled={sessionExpired}
                      >
                        ETH
                      </button>
                      <button
                        onClick={() => setCryptoType("usdt")}
                        className={`${buttonClass} ${
                          cryptoType === "usdt" ? "bg-red-800 scale-105 font-semibold" : ""
                        }`}
                        disabled={sessionExpired}
                      >
                        USDT
                      </button>
                    </div>

                    <div className="flex flex-col items-center">
                      <div className="inline-block p-3 border border-red-900 rounded">
                        <QRCodeCanvas
                          value={getQrValue(cryptoType)}
                          size={160}
                          bgColor="#000000"
                          fgColor="#ffffff" // white QR as requested
                        />
                      </div>
                      <p id="crypto-address" className="mt-2 text-red-400 break-all">
                        {cryptoAddresses[cryptoType]}
                      </p>
                      <div className="flex gap-2 mt-2">
                        <button
                          onClick={() => copyText(cryptoAddresses[cryptoType])}
                          className={buttonClass}
                          disabled={sessionExpired}
                        >
                          {copied ? "Copied!" : "Copy Address"}
                        </button>
                        <button
                          onClick={() => {
                            alert("Payment received? (demo)");
                            if (selectedProduct?.id === "cart") setCart([]);
                            closeModal();
                          }}
                          className={buttonClass}
                          disabled={sessionExpired}
                        >
                          I Paid
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Google Pay */}
                {paymentMethod === "gpay" && (
                  <div className="text-center">
                    <p>Pay securely with Google Pay.</p>
                    <button
                      onClick={() => {
                        alert("Proceeding with Google Pay (demo)");
                        if (selectedProduct?.id === "cart") setCart([]);
                        closeModal();
                      }}
                      className={`${buttonClass} mt-4`}
                      disabled={sessionExpired}
                    >
                      Proceed with GPay
                    </button>
                  </div>
                )}

                {/* Apple Pay */}
                {paymentMethod === "applepay" && (
                  <div className="text-center">
                    <p>Pay securely with Apple Pay.</p>
                    <button
                      onClick={() => {
                        alert("Proceeding with Apple Pay (demo)");
                        if (selectedProduct?.id === "cart") setCart([]);
                        closeModal();
                      }}
                      className={`${buttonClass} mt-4`}
                      disabled={sessionExpired}
                    >
                      Proceed with Apple Pay
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
