import React from 'react';
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

export default function QuickActions({ onAddAccount }) {
  return (
    <div className="flex flex-wrap gap-3">
      <Button
        onClick={onAddAccount}
        className="wealth-gradient text-white hover:scale-105 transition-transform"
        size="sm"
      >
        <Plus className="w-4 h-4 mr-2" />
        Add Account
      </Button>
    </div>
  );
}