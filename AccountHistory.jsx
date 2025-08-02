import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, TrendingDown, Wallet, CreditCard } from "lucide-react";

export default function AccountSummary({ accounts }) {
  const totalAssets = accounts
    .filter(account => account.category === 'asset')
    .reduce((sum, account) => sum + account.current_balance, 0);

  const totalLiabilities = accounts
    .filter(account => account.category === 'liability')
    .reduce((sum, account) => sum + account.current_balance, 0);

  const netWorth = totalAssets - totalLiabilities;
  const totalAccounts = accounts.length;

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
      <Card className="glass-card metric-card border-none">
        <CardHeader className="pb-3">
          <CardTitle className="text-slate-600 font-semibold text-lg flex items-center gap-2">
            Net Worth
            <TrendingUp className="w-5 h-5 text-green-500" />
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className={`text-3xl font-bold ${netWorth >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            ₹{netWorth.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </p>
          <p className="text-sm text-slate-500 mt-1">Total value across all accounts</p>
        </CardContent>
      </Card>

      <Card className="glass-card metric-card border-none">
        <CardHeader className="pb-3">
          <CardTitle className="text-slate-600 font-semibold text-lg flex items-center gap-2">
            Total Assets
            <TrendingUp className="w-5 h-5 text-blue-500" />
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-bold text-slate-900">
            ₹{totalAssets.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </p>
          <p className="text-sm text-slate-500 mt-1">Money you own</p>
        </CardContent>
      </Card>

      <Card className="glass-card metric-card border-none">
        <CardHeader className="pb-3">
          <CardTitle className="text-slate-600 font-semibold text-lg flex items-center gap-2">
            Total Liabilities
            <TrendingDown className="w-5 h-5 text-red-500" />
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-bold text-red-600">
            ₹{totalLiabilities.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </p>
          <p className="text-sm text-slate-500 mt-1">Money you owe</p>
        </CardContent>
      </Card>

      <Card className="glass-card metric-card border-none">
        <CardHeader className="pb-3">
          <CardTitle className="text-slate-600 font-semibold text-lg flex items-center gap-2">
            Total Accounts
            <Wallet className="w-5 h-5 text-purple-500" />
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-bold text-slate-900">{totalAccounts}</p>
          <p className="text-sm text-slate-500 mt-1">Active financial accounts</p>
        </CardContent>
      </Card>
    </div>
  );
}