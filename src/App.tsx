import { useCallback, useState } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { VideoShowcase } from './components/VideoShowcase';
import { AdvantageOrderBanner } from './components/AdvantageOrderBanner';
import { FeaturedDishes } from './components/FeaturedDishes';
import { CraftStory } from './components/CraftStory';
import { DigitalMenu } from './components/DigitalMenu';
import { TableBuilder } from './components/TableBuilder';
import { TrustAndInstagram } from './components/TrustAndInstagram';
import { ContactSection } from './components/ContactSection';
import { DishModal } from './components/DishModal';
import { CartDrawer } from './components/CartDrawer';
import { Footer } from './components/Footer';
import { MobileStickyBar } from './components/MobileStickyBar';
import type { MenuItem } from './data/restaurant';
import { useCart, type CartItem } from './hooks/useCart';

export default function App() {
  const cart = useCart();
  const [selectedDish, setSelectedDish] = useState<MenuItem | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === message ? null : prev));
    }, 2400);
  }, []);

  const handleAddToCart = useCallback(
    (item: MenuItem, quantity = 1) => {
      cart.addItem(
        {
          id: item.id,
          name: item.name,
          price: item.price,
          portion: item.portion,
          image: item.image,
        },
        quantity
      );
      showToast(`${item.name} sepete eklendi`);
    },
    [cart, showToast]
  );

  const handleAddTableToCart = useCallback(
    (
      batch: Array<{ item: Omit<CartItem, 'quantity'>; quantity: number }>,
      notePrefix: string
    ) => {
      cart.addMultiple(batch);
      cart.setNote((prev) => {
        const trimmed = prev.trim();
        if (!trimmed) return notePrefix;
        if (trimmed.includes(notePrefix)) return trimmed;
        return `${notePrefix}\n${trimmed}`;
      });
      cart.setIsOpen(true);
    },
    [cart]
  );

  return (
    <div className="min-h-screen bg-[#FAF7F0] text-[#171512]">
      <Navbar
        cartCount={cart.totalCount}
        onOpenCart={() => cart.setIsOpen(true)}
      />

      <main>
        <HeroSection />
        <VideoShowcase />
        <AdvantageOrderBanner />
        <DigitalMenu
          cartItems={cart.items}
          onSelectDish={setSelectedDish}
          onAddToCart={(item) => handleAddToCart(item, 1)}
          onUpdateQty={cart.updateQuantity}
        />
        <TableBuilder onAddTableToCart={handleAddTableToCart} />
        <CraftStory />
        <FeaturedDishes onSelectDish={setSelectedDish} />
        <TrustAndInstagram />
        <ContactSection />
      </main>

      <Footer />

      <MobileStickyBar
        cartCount={cart.totalCount}
        subtotal={cart.subtotal}
        onOpenCart={() => cart.setIsOpen(true)}
      />

      <DishModal
        dish={selectedDish}
        onClose={() => setSelectedDish(null)}
        onAddToCart={handleAddToCart}
      />

      <CartDrawer
        isOpen={cart.isOpen}
        items={cart.items}
        note={cart.note}
        subtotal={cart.subtotal}
        onClose={() => cart.setIsOpen(false)}
        onUpdateQty={cart.updateQuantity}
        onRemoveItem={cart.removeItem}
        onClearCart={cart.clearCart}
        onChangeNote={cart.setNote}
      />

      {/* Subtle transient confirmation toast on add-to-cart */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-16 left-1/2 z-50 -translate-x-1/2 whitespace-nowrap rounded-md bg-[#12110F] px-4 py-2.5 text-sm font-semibold text-[#F2C21A] shadow-lg lg:bottom-6"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
