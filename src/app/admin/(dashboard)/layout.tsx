"use client";

import { useState, createContext, useContext } from "react";
import AdminSidebar from "@/components/admin/AdminSidebar";

interface AdminLayoutContextType {
  isSidebarOpen: boolean;
  toggleSidebar: () => void;
  isCollapsed: boolean;
  toggleCollapse: () => void;
}

const AdminLayoutContext = createContext<AdminLayoutContextType | undefined>(
  undefined,
);

export function useAdminLayout() {
  const context = useContext(AdminLayoutContext);
  if (!context) {
    throw new Error("useAdminLayout must be used within AdminLayout");
  }
  return context;
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);

  const toggleSidebar = () => setIsSidebarOpen((prev) => !prev);
  const toggleCollapse = () => setIsCollapsed((prev) => !prev);

  return (
    <AdminLayoutContext.Provider
      value={{ isSidebarOpen, toggleSidebar, isCollapsed, toggleCollapse }}
    >
      <div className="flex min-h-screen bg-[#eef1f6] text-[#111827]">
        {/* Light Left Sidebar */}
        <AdminSidebar
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
          isCollapsed={isCollapsed}
          onToggleCollapse={toggleCollapse}
        />

        {/* Fluid Main Content Area */}
        <main
          className={`min-w-0 flex-1 overflow-x-hidden transition-[margin] duration-300 ${
            isCollapsed ? "lg:ml-20" : "lg:ml-72"
          }`}
        >
          {children}
        </main>
      </div>
    </AdminLayoutContext.Provider>
  );
}
