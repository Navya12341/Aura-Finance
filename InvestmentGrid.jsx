import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, TrendingDown, Trash2, Calendar, PieChart } from "lucide-react";
import { format } from "date-fns";

export default function InvestmentGrid({ investments, onDelete }) {
  if (investments.length === 0) {
    return (
      <div className="text-center py-12">
        <PieChart className="w-16 h-16 text-slate-300 mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-slate-700 mb-2">No investments yet</h3>
        <p className="text-slate-500">Start building your portfolio by adding your first investment</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {investments.map((investment) => {
        const currentValue = investment.shares * investment.current_price;
        const purchaseValue = investment.shares * investment.purchase_price;
        const gainLoss = currentValue - purchaseValue;
        const gainLossPercentage = ((gainLoss / purchaseValue) * 100);
        const isPositive = gainLoss >= 0;

        return (
          <Card key={investment.id} className="glass-card metric-card border-none">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-lg font-bold text-slate-900">
                    {investment.symbol}
                  </CardTitle>
                  <p className="text-sm text-slate-600 mt-1">{investment.name}</p>
                </div>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => onDelete(investment.id)}
                  className="text-red-500 hover:text-red-700 hover:bg-red-50"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </CardHeader>
            
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-600">Current Value</span>
                <span className="text-lg font-bold text-slate-900">
                  ₹{currentValue.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-600">Gain/Loss</span>
                <div className="text-right">
                  <div className={`flex items-center gap-1 ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
                    {isPositive ? (
                      <TrendingUp className="w-4 h-4" />
                    ) : (
                      <TrendingDown className="w-4 h-4" />
                    )}
                    <span className="font-semibold">
                      {isPositive ? '+' : ''}₹{gainLoss.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                  </div>
                  <Badge className={`mt-1 ${
                    isPositive ? 'bg-green-100 text-green-700 border-green-200' : 'bg-red-100 text-red-700 border-red-200'
                  }`}>
                    {isPositive ? '+' : ''}{gainLossPercentage.toFixed(2)}%
                  </Badge>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-600">Shares</span>
                  <span className="font-medium text-slate-900">{investment.shares}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-600">Avg. Purchase Price</span>
                  <span className="font-medium text-slate-900">
                    ₹{investment.purchase_price.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-600">Current Price</span>
                  <span className="font-medium text-slate-900">
                    ₹{investment.current_price.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>
              </div>

              {investment.sector && (
                <Badge className="bg-blue-100 text-blue-700 border-blue-200">
                  {investment.sector}
                </Badge>
              )}

              {investment.last_updated && (
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <Calendar className="w-3 h-3" />
                  Updated {format(new Date(investment.last_updated), 'MMM d, yyyy')}
                </div>
              )}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}