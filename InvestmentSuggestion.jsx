import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Lightbulb, TrendingUp, RefreshCw, AlertTriangle, DollarSign, Activity } from "lucide-react";

export default function InvestmentSuggestions({ suggestions, isLoading, onRefresh, userProfile }) {
  const [investmentAmount, setInvestmentAmount] = React.useState('');
  const [personalizedTips, setPersonalizedTips] = React.useState([]);
  const [liveStockData, setLiveStockData] = React.useState({});
  const [isLoadingStocks, setIsLoadingStocks] = React.useState(false);

  const API_KEY = '1f55b9951efa475f8a086cfcd3c98138';

  React.useEffect(() => {
    if (suggestions && suggestions.length > 0) {
      fetchLiveStockData();
    }
  }, [suggestions]);

  React.useEffect(() => {
    if (investmentAmount && userProfile) {
      generatePersonalizedTips();
    }
  }, [investmentAmount, userProfile]);

  const fetchLiveStockData = async () => {
    if (!suggestions || suggestions.length === 0) return;
    
    setIsLoadingStocks(true);
    try {
      const stockSymbols = suggestions
        .filter(s => s.investment_type === 'stock' && s.symbol)
        .map(s => s.symbol)
        .slice(0, 5); // Limit to 5 stocks to avoid rate limits

      const stockDataPromises = stockSymbols.map(async (symbol) => {
        try {
          // Try Indian stocks first (NSE format)
          let response = await fetch(`https://api.twelvedata.com/price?symbol=${symbol}.NSE&apikey=${API_KEY}`);
          
          if (!response.ok) {
            // If NSE fails, try BSE
            response = await fetch(`https://api.twelvedata.com/price?symbol=${symbol}.BSE&apikey=${API_KEY}`);
          }
          
          if (!response.ok) {
            // If Indian exchanges fail, try without exchange suffix
            response = await fetch(`https://api.twelvedata.com/price?symbol=${symbol}&apikey=${API_KEY}`);
          }

          const data = await response.json();
          
          if (data.price) {
            // Get additional info
            const infoResponse = await fetch(`https://api.twelvedata.com/quote?symbol=${symbol}.NSE&apikey=${API_KEY}`);
            const infoData = await infoResponse.json();
            
            return {
              symbol,
              price: parseFloat(data.price),
              change: infoData.percent_change ? parseFloat(infoData.percent_change) : null,
              high: infoData.high ? parseFloat(infoData.high) : null,
              low: infoData.low ? parseFloat(infoData.low) : null,
              volume: infoData.volume ? parseInt(infoData.volume) : null,
              lastUpdate: new Date().toISOString()
            };
          }
          return null;
        } catch (error) {
          console.error(`Error fetching data for ${symbol}:`, error);
          return null;
        }
      });

      const results = await Promise.all(stockDataPromises);
      const validResults = results.filter(result => result !== null);
      
      const stockDataMap = {};
      validResults.forEach(stock => {
        stockDataMap[stock.symbol] = stock;
      });
      
      setLiveStockData(stockDataMap);
    } catch (error) {
      console.error('Error fetching live stock data:', error);
    }
    setIsLoadingStocks(false);
  };

  const generatePersonalizedTips = () => {
    const amount = parseFloat(investmentAmount);
    if (!amount || amount <= 0) return;

    const tips = [];
    const { risk_tolerance, investment_experience, annual_income } = userProfile;

    // Emergency Fund Check
    const emergencyFund = (annual_income / 12) * 6;
    if (amount > emergencyFund * 0.5) {
      tips.push({
        type: 'warning',
        message: `Ensure you have ₹${emergencyFund.toLocaleString('en-IN')} as emergency fund before investing.`
      });
    }

    // Risk-based allocation with specific amounts
    if (risk_tolerance === 'conservative') {
      tips.push({
        type: 'allocation',
        message: `Conservative Portfolio for ₹${amount.toLocaleString('en-IN')}:
        • ₹${(amount * 0.3).toLocaleString('en-IN')} in large-cap stocks (TCS, Reliance, HDFC Bank)
        • ₹${(amount * 0.4).toLocaleString('en-IN')} in debt mutual funds or bonds
        • ₹${(amount * 0.2).toLocaleString('en-IN')} in FDs or liquid funds
        • ₹${(amount * 0.1).toLocaleString('en-IN')} in gold ETFs`
      });
    } else if (risk_tolerance === 'moderate') {
      tips.push({
        type: 'allocation',
        message: `Balanced Portfolio for ₹${amount.toLocaleString('en-IN')}:
        • ₹${(amount * 0.6).toLocaleString('en-IN')} in equity (mix of large-cap and mid-cap)
        • ₹${(amount * 0.25).toLocaleString('en-IN')} in debt instruments
        • ₹${(amount * 0.1).toLocaleString('en-IN')} in FDs for stability
        • ₹${(amount * 0.05).toLocaleString('en-IN')} in gold for diversification`
      });
    } else {
      tips.push({
        type: 'allocation',
        message: `Aggressive Portfolio for ₹${amount.toLocaleString('en-IN')}:
        • ₹${(amount * 0.5).toLocaleString('en-IN')} in growth stocks and small-caps
        • ₹${(amount * 0.3).toLocaleString('en-IN')} in large-cap stocks
        • ₹${(amount * 0.15).toLocaleString('en-IN')} in international funds
        • ₹${(amount * 0.05).toLocaleString('en-IN')} in alternative investments`
      });
    }

    // Experience-based advice with amounts
    if (investment_experience === 'beginner' && amount > 50000) {
      tips.push({
        type: 'advice',
        message: `As a beginner, start with ₹${Math.min(amount * 0.6, 50000).toLocaleString('en-IN')} in index funds through SIP. Invest remaining ₹${(amount - Math.min(amount * 0.6, 50000)).toLocaleString('en-IN')} gradually over 6 months.`
      });
    } else if (investment_experience === 'intermediate') {
      tips.push({
        type: 'advice',
        message: `With your experience, consider ₹${(amount * 0.7).toLocaleString('en-IN')} in direct equity and ₹${(amount * 0.3).toLocaleString('en-IN')} in mutual funds for diversification.`
      });
    }

    // SIP recommendations
    const sipAmount = Math.min(amount / 12, annual_income * 0.1 / 12);
    tips.push({
      type: 'sip',
      message: `Consider starting a SIP of ₹${sipAmount.toLocaleString('en-IN')} per month instead of lump sum investment for better rupee cost averaging.`
    });

    setPersonalizedTips(tips);
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-semibold text-slate-900">AI-Powered Investment Suggestions</h3>
          <Button disabled variant="outline">
            <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
            Generating...
          </Button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {Array(4).fill(0).map((_, i) => (
            <div key={i} className="glass-card border-none p-6 animate-pulse">
              <div className="h-6 bg-slate-200 rounded mb-4"></div>
              <div className="space-y-2">
                <div className="h-4 bg-slate-200 rounded w-3/4"></div>
                <div className="h-4 bg-slate-200 rounded w-1/2"></div>
                <div className="h-4 bg-slate-200 rounded w-2/3"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!suggestions || suggestions.length === 0) {
    return (
      <div className="text-center py-12">
        <Lightbulb className="w-16 h-16 text-slate-300 mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-slate-700 mb-2">No suggestions yet</h3>
        <p className="text-slate-500 mb-6">Click "Get Suggestions" to receive AI-powered investment recommendations</p>
        <Button onClick={onRefresh} className="wealth-gradient text-white">
          <Lightbulb className="w-4 h-4 mr-2" />
          Get Suggestions
        </Button>
      </div>
    );
  }

  const getRiskColor = (risk) => {
    switch (risk?.toLowerCase()) {
      case 'low': return 'bg-green-100 text-green-700 border-green-200';
      case 'medium': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'high': return 'bg-red-100 text-red-700 border-red-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-xl font-semibold text-slate-900 flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-yellow-500" />
            AI-Powered Investment Suggestions
          </h3>
          <p className="text-slate-600 mt-1">Personalized recommendations with live market data</p>
        </div>
        <div className="flex gap-2">
          <Button 
            onClick={fetchLiveStockData} 
            variant="outline" 
            className="border-blue-200 text-blue-700 hover:bg-blue-50"
            disabled={isLoadingStocks}
          >
            {isLoadingStocks ? (
              <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <Activity className="w-4 h-4 mr-2" />
            )}
            Live Data
          </Button>
          <Button onClick={onRefresh} variant="outline" className="border-green-200 text-green-700 hover:bg-green-50">
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Personalized Investment Calculator */}
      <Card className="glass-card border-none">
        <CardHeader>
          <CardTitle className="text-slate-600 font-semibold text-lg flex items-center gap-2">
            <DollarSign className="w-5 h-5 text-green-500" />
            Personalized Investment Allocation Plan
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex gap-4 items-end">
              <div className="flex-1">
                <Label className="text-sm font-medium text-slate-700">How much do you want to invest?</Label>
                <Input
                  type="number"
                  placeholder="Enter amount in ₹"
                  value={investmentAmount}
                  onChange={(e) => setInvestmentAmount(e.target.value)}
                  className="mt-1"
                />
              </div>
              <Button 
                onClick={generatePersonalizedTips}
                className="wealth-gradient text-white"
                disabled={!investmentAmount}
              >
                Get Allocation Plan
              </Button>
            </div>
            
            {personalizedTips.length > 0 && (
              <div className="space-y-3 pt-4 border-t">
                {personalizedTips.map((tip, index) => (
                  <div key={index} className={`p-4 rounded-lg border ${
                    tip.type === 'warning' ? 'bg-yellow-50 border-yellow-200' :
                    tip.type === 'allocation' ? 'bg-blue-50 border-blue-200' :
                    tip.type === 'sip' ? 'bg-purple-50 border-purple-200' :
                    'bg-green-50 border-green-200'
                  }`}>
                    <p className={`text-sm font-medium whitespace-pre-line ${
                      tip.type === 'warning' ? 'text-yellow-800' :
                      tip.type === 'allocation' ? 'text-blue-800' :
                      tip.type === 'sip' ? 'text-purple-800' :
                      'text-green-800'
                    }`}>
                      {tip.message}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-yellow-600 mt-0.5" />
        <div>
          <p className="text-sm font-medium text-yellow-800">Investment Disclaimer</p>
          <p className="text-xs text-yellow-700 mt-1">
            These are AI-generated suggestions with live market data for educational purposes. Market prices are real-time but past performance doesn't guarantee future returns. Always conduct your own research and consult with a financial advisor.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {suggestions.map((suggestion, index) => {
          const liveData = liveStockData[suggestion.symbol];
          const hasLiveData = liveData && suggestion.investment_type === 'stock';
          
          return (
            <Card key={index} className="glass-card metric-card border-none">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg font-bold text-slate-900 flex items-center gap-2">
                      {suggestion.symbol}
                      {hasLiveData && (
                        <Badge className="bg-green-100 text-green-700 text-xs">
                          LIVE
                        </Badge>
                      )}
                    </CardTitle>
                    <p className="text-sm text-slate-600 mt-1">{suggestion.name}</p>
                  </div>
                  <Badge className={getRiskColor(suggestion.risk_level)}>
                    {suggestion.risk_level} Risk
                  </Badge>
                </div>
              </CardHeader>
              
              <CardContent className="space-y-4">
                {hasLiveData ? (
                  <div className="bg-slate-50 p-3 rounded-lg space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium text-slate-700">Live Price</span>
                      <span className="text-xl font-bold text-slate-900">
                        {formatCurrency(liveData.price)}
                      </span>
                    </div>
                    {liveData.change && (
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-slate-600">Today's Change</span>
                        <div className="flex items-center gap-1">
                          {liveData.change >= 0 ? (
                            <TrendingUp className="w-4 h-4 text-green-500" />
                          ) : (
                            <TrendingUp className="w-4 h-4 text-red-500 rotate-180" />
                          )}
                          <span className={`font-semibold ${
                            liveData.change >= 0 ? 'text-green-600' : 'text-red-600'
                          }`}>
                            {liveData.change > 0 ? '+' : ''}{liveData.change.toFixed(2)}%
                          </span>
                        </div>
                      </div>
                    )}
                    {liveData.high && liveData.low && (
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-slate-600">Day Range</span>
                        <span className="text-slate-700">
                          ₹{liveData.low.toFixed(2)} - ₹{liveData.high.toFixed(2)}
                        </span>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-slate-500 uppercase tracking-wide">Price Range</p>
                      <p className="font-semibold text-slate-900">{suggestion.price_range}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 uppercase tracking-wide">Expected Return</p>
                      <div className="flex items-center gap-1">
                        <TrendingUp className="w-4 h-4 text-green-500" />
                        <p className="font-semibold text-green-600">{suggestion.expected_return}</p>
                      </div>
                    </div>
                  </div>
                )}

                <div>
                  <p className="text-xs text-slate-500 uppercase tracking-wide mb-2">Investment Rationale</p>
                  <p className="text-sm text-slate-700 leading-relaxed">{suggestion.reason}</p>
                </div>

                {investmentAmount && (
                  <div className="bg-blue-50 p-3 rounded-lg">
                    <p className="text-sm font-medium text-blue-800">
                      Suggested allocation: ₹{((parseFloat(investmentAmount) * 0.15)).toLocaleString('en-IN')} - ₹{((parseFloat(investmentAmount) * 0.25)).toLocaleString('en-IN')}
                    </p>
                  </div>
                )}

                <div className="pt-3 border-t border-slate-200 flex justify-between items-center">
                  <Badge className="bg-blue-100 text-blue-700 border-blue-200">
                    {suggestion.investment_type?.replace('_', ' ')}
                  </Badge>
                  {hasLiveData && (
                    <span className="text-xs text-slate-400">
                      Updated: {new Date(liveData.lastUpdate).toLocaleTimeString()}
                    </span>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}