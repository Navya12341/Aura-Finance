import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Account } from "@/entities/Account";
import { Investment } from "@/entities/Investment";
import { Goal } from "@/entities/Goal";
import {
  TrendingUp,
  PieChart,
  Target,
  CreditCard,
  Settings,
  BarChart3,
  Wallet,
  User
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";

const navigationItems = [
  {
    title: "Dashboard",
    url: createPageUrl("Dashboard"),
    icon: BarChart3,
  },
  {
    title: "Accounts",
    url: createPageUrl("Accounts"),
    icon: Wallet,
  },
  {
    title: "Investments",
    url: createPageUrl("Investments"),
    icon: TrendingUp,
  },
  {
    title: "Goals",
    url: createPageUrl("Goals"),
    icon: Target,
  },
  {
    title: "Budget",
    url: createPageUrl("Budget"),
    icon: PieChart,
  },
  {
    title: "Profile",
    url: createPageUrl("Profile"),
    icon: User,
  },
];

export default function Layout({ children, currentPageName }) {
  const location = useLocation();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <style>
        {`
          :root {
            --wealth-primary: #1e40af;
            --wealth-primary-light: #3b82f6;
            --wealth-secondary: #059669;
            --wealth-accent: #7c3aed;
            --wealth-surface: rgba(255, 255, 255, 0.8);
            --wealth-surface-hover: rgba(255, 255, 255, 0.9);
            --wealth-text-primary: #0f172a;
            --wealth-text-secondary: #64748b;
            --wealth-success: #10b981;
            --wealth-danger: #ef4444;
            --wealth-warning: #f59e0b;
          }

          .glass-card {
            background: var(--wealth-surface);
            backdrop-filter: blur(20px);
            border: 1px solid rgba(255, 255, 255, 0.3);
            box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
          }

          .glass-card:hover {
            background: var(--wealth-surface-hover);
            transform: translateY(-2px);
            box-shadow: 0 12px 40px rgba(0, 0, 0, 0.15);
          }

          .wealth-gradient {
            background: linear-gradient(135deg, var(--wealth-primary) 0%, var(--wealth-primary-light) 100%);
          }

          .success-gradient {
            background: linear-gradient(135deg, var(--wealth-secondary) 0%, #34d399 100%);
          }

          .metric-card {
            transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          }

          .metric-card:hover {
            transform: translateY(-4px) scale(1.02);
          }

          .animate-counter {
            animation: countUp 1.5s ease-out;
          }

          @keyframes countUp {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
          }

          .progress-glow {
            box-shadow: 0 0 20px rgba(16, 185, 129, 0.3);
          }

          /* Stable Modal Styling */
          [data-radix-dialog-overlay] {
            position: fixed !important;
            inset: 0 !important;
            z-index: 1000 !important;
            background-color: rgba(0, 0, 0, 0.5) !important;
          }

          [data-radix-dialog-content] {
            position: fixed !important;
            left: 50% !important;
            top: 50% !important;
            z-index: 1001 !important;
            transform: translate(-50%, -50%) !important;
            width: 90vw !important;
            max-width: 600px !important;
            max-height: 85vh !important;
            overflow-y: auto !important;
            border-radius: 0.75rem !important;
          }

          /* Select dropdown positioning */
          [data-radix-select-content] {
            z-index: 1002 !important;
            position: fixed !important;
          }

          [data-radix-select-viewport] {
            padding: 0.25rem !important;
          }

          /* Prevent body scroll when modal is open */
          body:has([data-state="open"]) {
            overflow: hidden;
          }

          /* Stock search dropdown specific styling */
          .stock-search-dropdown {
            position: absolute !important;
            top: 100% !important;
            left: 0 !important;
            right: 0 !important;
            z-index: 1003 !important;
            background: white !important;
            border: 1px solid #e2e8f0 !important;
            border-radius: 0.5rem !important;
            box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1) !important;
            max-height: 16rem !important;
            overflow-y: auto !important;
          }
        `}
      </style>

      <SidebarProvider>
        <div className="min-h-screen flex w-full">
          <Sidebar className="border-r border-white/20 glass-card">
            <SidebarHeader className="border-b border-white/10 p-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 wealth-gradient rounded-xl flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="font-bold text-xl text-slate-900">WealthTracker</h2>
                  <p className="text-xs text-slate-500 font-medium">Personal Finance Coach</p>
                </div>
              </div>
            </SidebarHeader>

            <SidebarContent className="p-4">
              <SidebarGroup>
                <SidebarGroupLabel className="text-xs font-semibold text-slate-600 uppercase tracking-wider px-3 py-2">
                  Navigation
                </SidebarGroupLabel>
                <SidebarGroupContent>
                  <SidebarMenu className="space-y-1">
                    {navigationItems.map((item) => (
                      <SidebarMenuItem key={item.title}>
                        <SidebarMenuButton
                          asChild
                          className={`hover:bg-blue-50 hover:text-blue-700 transition-all duration-200 rounded-xl py-3 px-4 ${
                            location.pathname === item.url ? 'bg-blue-50 text-blue-700 font-semibold' : 'text-slate-600'
                          }`}
                        >
                          <Link to={item.url} className="flex items-center gap-3">
                            <item.icon className="w-5 h-5" />
                            <span className="font-medium">{item.title}</span>
                          </Link>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    ))}
                  </SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>
            </SidebarContent>

            <SidebarFooter className="border-t border-white/10 p-4">
              <div className="flex items-center gap-3 px-2">
                <div className="w-8 h-8 bg-gradient-to-r from-slate-200 to-slate-300 rounded-full flex items-center justify-center">
                  <User className="w-4 h-4 text-slate-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-slate-900 text-sm truncate">Your Wealth</p>
                  <p className="text-xs text-slate-500 truncate">Building financial freedom</p>
                </div>
              </div>
            </SidebarFooter>
          </Sidebar>

          <main className="flex-1 flex flex-col overflow-hidden">
            <header className="bg-white/60 backdrop-blur-sm border-b border-white/20 px-6 py-4 md:hidden">
              <div className="flex items-center gap-4">
                <SidebarTrigger className="hover:bg-slate-100 p-2 rounded-xl transition-colors duration-200" />
                <h1 className="text-xl font-bold text-slate-900">WealthTracker</h1>
              </div>
            </header>

            <div className="flex-1 overflow-auto">
              {children}
            </div>
          </main>
        </div>
      </SidebarProvider>
    </div>
  );
}