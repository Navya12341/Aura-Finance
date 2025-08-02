import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Search, TrendingUp, Loader2 } from "lucide-react";

export default function AddInvestmentModal({ isOpen, onClose, onSave, accounts }) {
  const [formData, setFormData] = useState({
    symbol: '',
    name: '',
    shares: '',
    purchase_price: '',
    current_price: '',
    account_id: '',
    investment_type: 'stock',
    sector: '',
    last_updated: new Date().toISOString()
  });
  
  const [stockSearchResults, setStockSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [selectedStock, setSelectedStock] = useState(null);

  const API_KEY = '1f55b9951efa475f8a086cfcd3c98138';

  // Comprehensive Indian stock list with mock data as fallback
  const indianStocks = {
    'RELIANCE': { name: 'Reliance Industries Limited', price: 2456.50, change: 2.34 },
    'TCS': { name: 'Tata Consultancy Services', price: 3245.80, change: 1.87 },
    'HDFCBANK': { name: 'HDFC Bank Limited', price: 1678.90, change: -0.45 },
    'INFY': { name: 'Infosys Limited', price: 1456.70, change: 1.23 },
    'HINDUNILVR': { name: 'Hindustan Unilever Limited', price: 2567.30, change: 0.89 },
    'ITC': { name: 'ITC Limited', price: 345.60, change: -1.12 },
    'SBIN': { name: 'State Bank of India', price: 567.80, change: 2.45 },
    'BHARTIARTL': { name: 'Bharti Airtel Limited', price: 876.50, change: 1.67 },
    'ASIANPAINT': { name: 'Asian Paints Limited', price: 3234.70, change: 0.78 },
    'MARUTI': { name: 'Maruti Suzuki India Limited', price: 9876.40, change: -0.34 },
    'LT': { name: 'Larsen & Toubro Limited', price: 2345.60, change: 1.89 },
    'AXISBANK': { name: 'Axis Bank Limited', price: 987.30, change: 1.45 },
    'ICICIBANK': { name: 'ICICI Bank Limited', price: 876.90, change: 0.67 },
    'KOTAKBANK': { name: 'Kotak Mahindra Bank Limited', price: 1789.50, change: -0.89 },
    'WIPRO': { name: 'Wipro Limited', price: 456.80, change: 2.12 }
  };

  useEffect(() => {
    if (formData.symbol && formData.symbol.length > 1) {
      searchStocks(formData.symbol);
    } else {
      setStockSearchResults([]);
    }
  }, [formData.symbol]);

  const searchStocks = async (query) => {
    setIsSearching(true);
    try {
      const localResults = searchLocalStocks(query);
      setStockSearchResults(localResults);
    } catch (error) {
      console.error('Error searching stocks:', error);
    }
    setIsSearching(false);
  };

  const searchLocalStocks = (query) => {
    const results = [];
    
    Object.entries(indianStocks).forEach(([symbol, data]) => {
      if (symbol.toLowerCase().includes(query.toLowerCase()) ||
          data.name.toLowerCase().includes(query.toLowerCase())) {
        results.push({
          symbol,
          name: data.name,
          price: data.price,
          change: data.change,
          exchange: 'NSE',
          currency: 'INR'
        });
      }
    });
    
    return results.slice(0, 8);
  };

  const handleStockSelect = (stock) => {
    setSelectedStock(stock);
    setFormData({
      ...formData,
      symbol: stock.symbol,
      name: stock.name,
      investment_type: 'stock',
      sector: getSectorForStock(stock.symbol),
      current_price: stock.price,
      purchase_price: stock.price
    });
    setStockSearchResults([]);
  };

  const getSectorForStock = (symbol) => {
    const sectors = {
      'RELIANCE': 'Oil & Gas',
      'TCS': 'IT Services',
      'HDFCBANK': 'Banking',
      'INFY': 'IT Services',
      'HINDUNILVR': 'FMCG',
      'ITC': 'FMCG',
      'SBIN': 'Banking',
      'BHARTIARTL': 'Telecom',
      'ASIANPAINT': 'Paints',
      'MARUTI': 'Automobile'
    };
    return sectors[symbol] || 'Other';
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      ...formData,
      shares: parseFloat(formData.shares) || 0,
      purchase_price: parseFloat(formData.purchase_price) || 0,
      current_price: parseFloat(formData.current_price) || 0,
      last_updated: new Date().toISOString()
    });
    
    // Reset form
    setFormData({
      symbol: '',
      name: '',
      shares: '',
      purchase_price: '',
      current_price: '',
      account_id: '',
      investment_type: 'stock',
      sector: '',
      last_updated: new Date().toISOString()
    });
    setSelectedStock(null);
    setStockSearchResults([]);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="glass-card border-none">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-slate-900">Add Stock Investment</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-6 mt-6">
          {/* Stock Search */}
          <div className="space-y-2 relative">
            <Label htmlFor="symbol" className="text-sm font-semibold text-slate-700">
              Search Stock Symbol or Company Name
            </Label>
            <div className="relative">
              <Input
                id="symbol"
                value={formData.symbol}
                onChange={(e) => setFormData({...formData, symbol: e.target.value.toUpperCase()})}
                placeholder="Type RELIANCE, TCS, HDFC, etc."
                className="border-slate-200 focus:border-blue-500 pr-10"
                required
              />
              <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                {isSearching ? (
                  <Loader2 className="w-4 h-4 animate-spin text-slate-400" />
                ) : (
                  <Search className="w-4 h-4 text-slate-400" />
                )}
              </div>
            </div>

            {/* Search Results Dropdown */}
            {stockSearchResults.length > 0 && (
              <div className="stock-search-dropdown">
                {stockSearchResults.map((stock, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => handleStockSelect(stock)}
                    className="w-full p-4 text-left hover:bg-slate-50 border-b border-slate-100 last:border-b-0 flex items-center justify-between transition-colors"
                  >
                    <div>
                      <p className="font-semibold text-slate-900">{stock.symbol}</p>
                      <p className="text-sm text-slate-600 truncate">{stock.name}</p>
                      <p className="text-xs text-slate-500">{stock.exchange} • {getSectorForStock(stock.symbol)}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-slate-900">₹{stock.price.toFixed(2)}</p>
                      <div className="flex items-center gap-1">
                        <TrendingUp className={`w-3 h-3 ${
                          stock.change >= 0 ? 'text-green-500' : 'text-red-500 rotate-180'
                        }`} />
                        <span className={`text-xs font-medium ${
                          stock.change >= 0 ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {stock.change > 0 ? '+' : ''}{stock.change.toFixed(2)}%
                        </span>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Selected Stock Info */}
          {selectedStock && (
            <>
              <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <h4 className="font-semibold text-blue-900">{selectedStock.symbol}</h4>
                    <p className="text-sm text-blue-700">{selectedStock.name}</p>
                    <p className="text-xs text-blue-600">{getSectorForStock(selectedStock.symbol)} • {selectedStock.exchange}</p>
                  </div>
                  <Badge className="bg-blue-100 text-blue-800 border-blue-300">
                    Current Price
                  </Badge>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-xl font-bold text-blue-900">
                    ₹{selectedStock.price.toFixed(2)}
                  </span>
                  <div className="flex items-center gap-1">
                    <TrendingUp className={`w-4 h-4 ${
                      selectedStock.change >= 0 ? 'text-green-500' : 'text-red-500 rotate-180'
                    }`} />
                    <span className={`text-sm font-medium ${
                      selectedStock.change >= 0 ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {selectedStock.change > 0 ? '+' : ''}{selectedStock.change.toFixed(2)}%
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="shares" className="text-sm font-semibold text-slate-700">Number of Shares</Label>
                  <Input
                    id="shares"
                    type="number"
                    step="1"
                    min="1"
                    value={formData.shares}
                    onChange={(e) => setFormData({...formData, shares: e.target.value})}
                    placeholder="100"
                    className="border-slate-200 focus:border-blue-500"
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="purchase_price" className="text-sm font-semibold text-slate-700">
                    Your Purchase Price per Share
                  </Label>
                  <Input
                    id="purchase_price"
                    type="number"
                    step="0.01"
                    value={formData.purchase_price}
                    onChange={(e) => setFormData({...formData, purchase_price: e.target.value})}
                    placeholder="2500.00"
                    className="border-slate-200 focus:border-blue-500"
                    required
                  />
                </div>
              </div>

              {formData.shares && formData.purchase_price && (
                <div className="bg-slate-50 p-4 rounded-lg">
                  <h4 className="font-semibold text-slate-900 mb-3">Investment Summary</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-slate-600">Total Investment</p>
                      <p className="font-semibold text-slate-900 text-lg">
                        ₹{(parseFloat(formData.shares || 0) * parseFloat(formData.purchase_price || 0)).toLocaleString('en-IN')}
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-600">Current Value</p>
                      <p className="font-semibold text-slate-900 text-lg">
                        ₹{(parseFloat(formData.shares || 0) * selectedStock.price).toLocaleString('en-IN')}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {accounts.length > 0 && (
                <div className="space-y-2">
                  <Label htmlFor="account_id" className="text-sm font-semibold text-slate-700">Investment Account (Optional)</Label>
                  <Select
                    value={formData.account_id}
                    onValueChange={(value) => setFormData({...formData, account_id: value})}
                  >
                    <SelectTrigger className="border-slate-200 focus:border-blue-500">
                      <SelectValue placeholder="Select account" />
                    </SelectTrigger>
                    <SelectContent>
                      {accounts.map((account) => (
                        <SelectItem key={account.id} value={account.id}>
                          {account.name} - ₹{account.current_balance.toLocaleString('en-IN')}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </>
          )}

          <div className="flex justify-end gap-3 pt-6 border-t border-slate-200">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button 
              type="submit" 
              className="wealth-gradient text-white"
              disabled={!selectedStock || !formData.shares || !formData.purchase_price}
            >
              Add Investment
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}