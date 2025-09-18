'use client';

import { ReactNode, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  BarChart3, 
  Users, 
  Building2, 
  Calendar, 
  CreditCard, 
  Star, 
  FileText, 
  Settings, 
  LogOut,
  Search,
  Bell,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  Home,
  Bed,
  Image as ImageIcon,
  ImagePlus,
  BookOpen,
  Building
} from 'lucide-react';
import Link from 'next/link';

interface AdminLayoutProps {
  children: ReactNode;
}

export default function AdminLayout({ children }: AdminLayoutProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [expandedItems, setExpandedItems] = useState<string[]>(['banner']);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    router.push('/');
  };

  const isActiveRoute = (route: string) => {
    return pathname === route;
  };

  const toggleExpanded = (itemId: string) => {
    setExpandedItems(prev => 
      prev.includes(itemId) 
        ? prev.filter(id => id !== itemId)
        : [...prev, itemId]
    );
  };

  const toggleSidebar = () => {
    setSidebarCollapsed(!sidebarCollapsed);
  };

  const navigationItems = [
    { 
      id: 'dashboard',
      href: '/dashboard', 
      icon: BarChart3, 
      label: 'Dashboard',
      type: 'link'
    },
    { 
      id: 'users',
      href: '/users', 
      icon: Users, 
      label: 'Users',
      type: 'link'
    },
    {
      id: 'gallery',
      href: '/gallery',
      icon: ImageIcon,
      label: 'Gallery',
      type: 'link'
    },
    {
      id: 'blogs',
      href: '/blogs',
      icon: BookOpen,
      label: 'Blogs',
      type: 'link'
    },
    {
      id: 'about-us',
      href: '/about-us',
      icon: Building2,
      label: 'About Us',
      type: 'link'
    },
    {
      id: 'room-categories',
      href: '/room-categories',
      icon: Building,
      label: 'Room Categories',
      type: 'link'
    },
    {
      id: 'rooms',
      href: '/room',
      icon: Bed,
      label: 'Rooms',
      type: 'link'
    }
  ];

  const bannerItems = [
    {
      id: 'opening-banner',
      href: '/opening-banner',
      icon: ImageIcon,
      label: 'Opening Banner'
    },
    {
      id: 'banners',
      href: '/banners',
      icon: ImagePlus,
      label: 'HeroSection Banner'
    }
  ];

  const featureItems = [
    { href: '/settings', icon: Settings, label: 'Settings' },
  ];

  return (
    <div className="min-h-screen bg-[#F2F8FC] flex">
      {/* Fixed Sidebar */}
      <div className={`${sidebarCollapsed ? 'w-16' : 'w-64'} bg-white/80 border-r border-gray-200 rounded-r-lg shadow-lg fixed left-0 top-3 h-[95vh] z-50 transition-all duration-300`}>
        <div className={`${sidebarCollapsed ? 'p-3' : 'p-6'} h-full flex flex-col`}>
          {/* Logo */}
          <div className="flex items-center space-x-3 mb-8">
            <div className="w-8 h-8 bg-purple-600 rounded-full flex items-center justify-center">
              <span className="text-white text-sm font-bold">H</span>
            </div>
            {!sidebarCollapsed && (
              <span className="text-2xl font-bold text-gray-800 font-bricolage">Hotel Asian</span>
            )}
          </div>

          {/* Toggle Button */}
          <div className="mb-6 flex justify-center">
            <button
              onClick={toggleSidebar}
              className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200 transition-colors"
              title={sidebarCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
            >
              {sidebarCollapsed ? (
                <ChevronRight className="w-4 h-4 text-gray-600" />
              ) : (
                <ChevronLeft className="w-4 h-4 text-gray-600" />
              )}
            </button>
          </div>



          {/* Navigation */}
          <nav className="flex-1 space-y-2">
            <div className="space-y-1">
              {!sidebarCollapsed && (
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Main</h3>
              )}
              {navigationItems.map((item) => {
                const Icon = item.icon;
                
                if (item.type === 'expandable') {
                  const isExpanded = expandedItems.includes(item.id);
                  return (
                    <div key={item.id} className="space-y-1">
                      <button
                        onClick={() => toggleExpanded(item.id)}
                        className={`w-full flex items-center ${sidebarCollapsed ? 'justify-center' : 'justify-between'} p-3 rounded-lg text-gray-600 hover:bg-gray-100 transition-colors`}
                        title={sidebarCollapsed ? item.label : ''}
                      >
                        <div className={`flex items-center ${sidebarCollapsed ? 'justify-center' : 'space-x-3'}`}>
                          <Icon className="w-5 h-5" />
                          {!sidebarCollapsed && <span>{item.label}</span>}
                        </div>
                        {!sidebarCollapsed && (
                          isExpanded ? (
                            <ChevronDown className="w-4 h-4" />
                          ) : (
                            <ChevronRight className="w-4 h-4" />
                          )
                        )}
                      </button>
                      
                      {isExpanded && !sidebarCollapsed && (
                        <div className="ml-6 space-y-1">
                          {item.subItems?.map((subItem) => {
                            const SubIcon = subItem.icon;
                            const isActive = isActiveRoute(subItem.href);
                            return (
                              <a
                                key={subItem.href}
                                href={subItem.href}
                                className={`flex items-center space-x-3 p-2 rounded-lg transition-colors text-sm ${
                                  isActive 
                                    ? 'bg-purple-100 text-purple-700' 
                                    : 'text-gray-600 hover:bg-gray-100'
                                }`}
                              >
                                <SubIcon className="w-4 h-4" />
                                <span className={isActive ? 'font-medium' : ''}>{subItem.label}</span>
                              </a>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                } else {
                  const isActive = isActiveRoute(item.href || '');
                  return (
                    <a
                      key={item.href}
                      href={item.href || '#'}
                      className={`flex items-center ${sidebarCollapsed ? 'justify-center' : 'space-x-3'} p-3 rounded-lg transition-colors ${
                        isActive 
                          ? 'bg-purple-100 text-purple-700' 
                          : 'text-gray-600 hover:bg-gray-100'
                      }`}
                      title={sidebarCollapsed ? item.label : ''}
                    >
                      <Icon className="w-5 h-5" />
                      {!sidebarCollapsed && <span className={isActive ? 'font-medium' : ''}>{item.label}</span>}
                    </a>
                  );
                }
              })}
            </div>

            <div className="space-y-1">
              {!sidebarCollapsed && (
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Banner</h3>
              )}
              <button
                onClick={() => toggleExpanded('banner')}
                className={`w-full flex items-center ${sidebarCollapsed ? 'justify-center' : 'justify-between'} p-3 rounded-lg text-gray-600 hover:bg-gray-100 transition-colors`}
                title={sidebarCollapsed ? 'Banner' : ''}
              >
                <div className={`flex items-center ${sidebarCollapsed ? 'justify-center' : 'space-x-3'}`}>
                  <ImageIcon className="w-5 h-5" />
                  {!sidebarCollapsed && <span>Banner</span>}
                </div>
                {!sidebarCollapsed && (
                  expandedItems.includes('banner') ? (
                    <ChevronDown className="w-4 h-4" />
                  ) : (
                    <ChevronRight className="w-4 h-4" />
                  )
                )}
              </button>
              
              <AnimatePresence>
                {expandedItems.includes('banner') && !sidebarCollapsed && (
                  <motion.div
                    initial={{ opacity: 0, height: 0, y: -10 }}
                    animate={{ opacity: 1, height: 'auto', y: 0 }}
                    exit={{ opacity: 0, height: 0, y: -10 }}
                    transition={{ 
                      duration: 0.3, 
                      ease: "easeInOut",
                      opacity: { duration: 0.2 },
                      height: { duration: 0.3 }
                    }}
                    className="ml-6 space-y-1 overflow-hidden"
                  >
                    {bannerItems.map((item, index) => {
                      const Icon = item.icon;
                      const isActive = isActiveRoute(item.href);
                      return (
                        <motion.a
                          key={item.href}
                          href={item.href}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ 
                            duration: 0.3, 
                            delay: index * 0.1,
                            ease: "easeOut"
                          }}
                          className={`flex items-center space-x-3 p-2 rounded-lg transition-colors text-sm ${
                            isActive 
                              ? 'bg-purple-100 text-purple-700' 
                              : 'text-gray-600 hover:bg-gray-100'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                          <span className={isActive ? 'font-medium' : ''}>{item.label}</span>
                        </motion.a>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="space-y-1">
              {!sidebarCollapsed && (
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Features</h3>
              )}
              {featureItems.map((item) => {
                const Icon = item.icon;
                const isActive = isActiveRoute(item.href);
                return (
                  <a
                    key={item.href}
                    href={item.href}
                    className={`flex items-center ${sidebarCollapsed ? 'justify-center' : 'space-x-3'} p-3 rounded-lg transition-colors ${
                      isActive 
                        ? 'bg-purple-100 text-purple-700' 
                        : 'text-gray-600 hover:bg-gray-100'
                    }`}
                    title={sidebarCollapsed ? item.label : ''}
                  >
                    <Icon className="w-5 h-5" />
                    {!sidebarCollapsed && <span className={isActive ? 'font-medium' : ''}>{item.label}</span>}
                  </a>
                );
              })}
            </div>

            <div className="space-y-1">
              {!sidebarCollapsed && (
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">General</h3>
              )}
              <a href="#" className={`flex items-center ${sidebarCollapsed ? 'justify-center' : 'space-x-3'} p-3 text-gray-600 hover:bg-gray-100 rounded-lg`} title={sidebarCollapsed ? 'Settings' : ''}>
                <Settings className="w-5 h-5" />
                {!sidebarCollapsed && <span>Settings</span>}
              </a>
              <a href="#" className={`flex items-center ${sidebarCollapsed ? 'justify-center' : 'space-x-3'} p-3 text-gray-600 hover:bg-gray-100 rounded-lg`} title={sidebarCollapsed ? 'Web/Cash' : ''}>
                <CreditCard className="w-5 h-5" />
                {!sidebarCollapsed && <span>Web/Cash</span>}
              </a>
            </div>
          </nav>

          {/* Logout */}
          <button
            onClick={handleLogout}
            className={`w-full mt-8 flex items-center ${sidebarCollapsed ? 'justify-center' : 'space-x-3'} p-3 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors`}
            title={sidebarCollapsed ? 'Log out' : ''}
          >
            <LogOut className="w-5 h-5" />
            {!sidebarCollapsed && <span>Log out</span>}
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className={`flex-1 ${sidebarCollapsed ? 'ml-16' : 'ml-64'} transition-all duration-300`}>
        {/* Fixed Topbar */}
        <div className="fixed top-0 right-14 z-40">
          <div className="flex items-center justify-between p-6">
           
            
            <div className="flex items-center space-x-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search..."
                  className="pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>
              
              <div className="flex items-center space-x-3">
                <button className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
                  <Bell className="w-5 h-5" />
                </button>
                <button className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
                  <Settings className="w-5 h-5" />
                </button>
              </div>

              <div className="flex items-center space-x-3 bg-gray-50 p-2 rounded-lg">
                <div className="w-8 h-8 bg-gray-300 rounded-full"></div>
                <span className="text-gray-700 font-medium">Admin</span>
                <ChevronDown className="w-4 h-4 text-gray-500" />
              </div>
            </div>
          </div>
        </div>

                 {/* Page Content */}
         <div className="mt-24 max-w-5xl mx-auto">
           {children}
         </div>
      </div>
    </div>
  );
}
