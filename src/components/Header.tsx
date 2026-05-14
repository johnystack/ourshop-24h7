
import React from 'react';
import { ShoppingCart, Sun, Moon, Shield, User, Menu, ChevronRight, Crown } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetClose,
} from "@/components/ui/sheet";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { cn } from '@/lib/utils';

interface HeaderProps {
  onCartClick?: () => void;
  onAuthClick?: () => void;
  activeCategory?: string;
  setActiveCategory?: (category: string) => void;
}

const Header: React.FC<HeaderProps> = ({ onCartClick, onAuthClick, activeCategory, setActiveCategory }) => {
  const { items } = useCart();
  const { theme, toggleTheme } = useTheme();
  const { user, role, loading, signOut } = useAuth();
  const navigate = useNavigate();

  React.useEffect(() => {
    if (user) {
      console.log('--- Auth Debug ---');
      console.log('User ID:', user.id);
      console.log('Detected Role:', role);
      console.log('Is Admin:', role === 'admin' || role === 'super_admin');
      console.log('------------------');
    }
  }, [user, role]);
  
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);

  const categories = [
    { key: 'all', label: 'All Products', emoji: '🛍️' },
    { key: 'groceries', label: 'Groceries', emoji: '🥬' },
    { key: 'kitchen', label: 'Kitchen', emoji: '🍳' },
    { key: 'electronics', label: 'Electronics', emoji: '📱' },
    { key: 'appliances', label: 'Appliances', emoji: '🏠' },
    { key: 'clothing', label: 'Clothing', emoji: '👕' },
    { key: 'cosmetics', label: 'Cosmetics', emoji: '💄' }
  ];

  const handleDashboardClick = () => {
    if (!user) {
      onAuthClick?.();
      return;
    }
    navigate('/dashboard');
  };

  const NavLinks = () => (
    <>
      <Link to="/" className="text-gray-700 dark:text-gray-300 hover:text-purple-600 dark:hover:text-purple-400 transition-colors font-medium py-2">
        Home
      </Link>
      <Link to="/about" className="text-gray-700 dark:text-gray-300 hover:text-purple-600 dark:hover:text-purple-400 transition-colors font-medium py-2">
        About
      </Link>
      <Link to="/contact" className="text-gray-700 dark:text-gray-300 hover:text-purple-600 dark:hover:text-purple-400 transition-colors font-medium py-2">
        Contact
      </Link>
    </>
  );

  return (
    <header className="bg-white/90 dark:bg-gray-900/90 backdrop-blur-md shadow-lg sticky top-0 z-50 border-b border-purple-100 dark:border-purple-800">
      <div className="container mx-auto px-4 py-3 md:py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {/* Mobile Menu */}
            <div className="md:hidden">
              <Sheet>
                <SheetTrigger asChild>
                  <button className="p-2 -ml-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg">
                    <Menu size={24} />
                  </button>
                </SheetTrigger>
                <SheetContent side="left" className="w-[300px] sm:w-[400px] p-0">
                  <div className="p-6">
                    <SheetHeader>
                      <SheetTitle className="text-left flex items-center gap-2">
                        <div className="w-8 h-8 bg-gradient-to-r from-purple-600 to-red-600 rounded-lg flex items-center justify-center">
                          <span className="text-white font-bold text-lg">O</span>
                        </div>
                        <span className="font-bold bg-gradient-to-r from-purple-600 to-red-600 bg-clip-text text-transparent">
                          ourshop24h7
                        </span>
                      </SheetTitle>
                    </SheetHeader>
                    
                    <nav className="flex flex-col gap-2 mt-8">
                      <SheetClose asChild>
                        <Link to="/" className="text-gray-700 dark:text-gray-300 hover:text-purple-600 dark:hover:text-purple-400 transition-colors font-medium py-3 border-b border-border/50">
                          Home
                        </Link>
                      </SheetClose>

                      {user && (role === 'admin' || role === 'super_admin') && (
                        <SheetClose asChild>
                          <Link 
                            to={role === 'super_admin' ? '/superadmin' : '/admin'} 
                            className="text-purple-600 dark:text-purple-400 hover:text-purple-700 transition-colors font-bold py-3 border-b border-border/50 flex items-center gap-2"
                          >
                            {role === 'super_admin' ? <Crown size={20} /> : <Shield size={20} />}
                            Admin Panel
                          </Link>
                        </SheetClose>
                      )}
                      
                      <Accordion type="single" collapsible className="w-full">
                        <AccordionItem value="categories" className="border-b border-border/50">
                          <AccordionTrigger className="text-gray-700 dark:text-gray-300 hover:text-purple-600 dark:hover:text-purple-400 font-medium py-3 hover:no-underline">
                            Categories
                          </AccordionTrigger>
                          <AccordionContent>
                            <div className="flex flex-col gap-1 pl-4 pt-2">
                              {categories.map((cat) => (
                                <SheetClose key={cat.key} asChild>
                                  <button
                                    onClick={() => setActiveCategory?.(cat.key)}
                                    className={cn(
                                      "flex items-center justify-between py-2.5 px-3 rounded-lg text-sm transition-colors",
                                      activeCategory === cat.key
                                        ? "bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 font-bold"
                                        : "text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800"
                                    )}
                                  >
                                    <span className="flex items-center gap-2">
                                      <span>{cat.emoji}</span>
                                      {cat.label}
                                    </span>
                                    {activeCategory === cat.key && <ChevronRight size={14} />}
                                  </button>
                                </SheetClose>
                              ))}
                            </div>
                          </AccordionContent>
                        </AccordionItem>
                      </Accordion>

                      <SheetClose asChild>
                        <Link to="/about" className="text-gray-700 dark:text-gray-300 hover:text-purple-600 dark:hover:text-purple-400 transition-colors font-medium py-3 border-b border-border/50">
                          About
                        </Link>
                      </SheetClose>
                      <SheetClose asChild>
                        <Link to="/contact" className="text-gray-700 dark:text-gray-300 hover:text-purple-600 dark:hover:text-purple-400 transition-colors font-medium py-3 border-b border-border/50">
                          Contact
                        </Link>
                      </SheetClose>
                      
                      <button
                        onClick={toggleTheme}
                        className="flex items-center justify-between text-gray-700 dark:text-gray-300 hover:text-purple-600 dark:hover:text-purple-400 font-medium py-3 mt-4"
                      >
                        <span className="flex items-center gap-2">
                          {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
                          <span>{theme === 'light' ? 'Dark Mode' : 'Light Mode'}</span>
                        </span>
                      </button>
                    </nav>
                  </div>
                </SheetContent>
              </Sheet>
            </div>

            <Link to="/" className="flex items-center gap-2">
              <div className="w-8 h-8 md:w-10 md:h-10 bg-gradient-to-r from-purple-600 to-red-600 rounded-xl flex items-center justify-center">
                <span className="text-white font-bold text-lg md:text-xl">O</span>
              </div>
              <div className="hidden min-[360px]:block">
                <h1 className="text-lg md:text-xl font-bold bg-gradient-to-r from-purple-600 to-red-600 bg-clip-text text-transparent leading-tight">
                  ourshop24h7
                </h1>
                <p className="text-[10px] md:text-xs text-gray-600 dark:text-gray-300 hidden sm:block">Shop 24/7 Premium Quality</p>
              </div>
            </Link>
          </div>
          
          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center space-x-8">
            <NavLinks />
          </nav>
          
          <div className="flex items-center gap-2 md:space-x-4">
            <button
              onClick={toggleTheme}
              className="hidden md:block p-2 rounded-lg bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
              aria-label="Toggle theme"
            >
              {theme === 'light' ? (
                <Moon className="text-gray-600 dark:text-gray-400" size={20} />
              ) : (
                <Sun className="text-gray-600 dark:text-gray-400" size={20} />
              )}
            </button>
            
            {user && (role === 'admin' || role === 'super_admin') && (
              <button
                onClick={() => navigate(role === 'super_admin' ? '/superadmin' : '/admin')}
                className="p-2 rounded-lg bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white transition-all duration-300 shadow-lg flex items-center gap-2 border border-white/20"
                aria-label="Admin Panel"
                title={role === 'super_admin' ? 'Super Admin Panel' : 'Admin Panel'}
              >
                {role === 'super_admin' ? <Crown size={20} /> : <Shield size={20} />}
                <span className="hidden lg:inline text-xs font-bold uppercase tracking-wider">
                  Admin
                </span>
              </button>
            )}

            {user ? (
              <div className="flex items-center gap-2">
                <button
                  onClick={handleDashboardClick}
                  className="p-2 rounded-lg bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 transition-all duration-300 shadow-md flex items-center gap-2"
                  aria-label="Account"
                  title="My Account"
                >
                  <User size={20} />
                  <span className="hidden lg:inline text-xs font-bold uppercase tracking-wider">
                    Account
                  </span>
                </button>
              </div>
            ) : (
              onAuthClick && (
                <button
                  onClick={onAuthClick}
                  className="px-3 py-1.5 md:px-4 md:py-2 bg-gradient-to-r from-purple-500 to-red-500 hover:from-purple-600 hover:to-red-600 text-white rounded-lg transition-all duration-300 shadow-lg text-xs md:text-sm font-medium whitespace-nowrap"
                >
                  Sign In
                </button>
              )
            )}
            
            {onCartClick && (
              <button
                onClick={onCartClick}
                className="relative p-2 rounded-lg bg-gradient-to-r from-purple-500 to-red-500 hover:from-purple-600 hover:to-red-600 text-white transition-all duration-300 shadow-lg"
                aria-label="Shopping cart"
              >
                <ShoppingCart size={20} />
                {totalItems > 0 && (
                  <span className="absolute -top-1 -right-1 bg-yellow-400 text-purple-900 text-[10px] font-bold rounded-full h-4 w-4 md:h-5 md:w-5 flex items-center justify-center">
                    {totalItems}
                  </span>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
