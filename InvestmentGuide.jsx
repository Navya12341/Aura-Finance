import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { BookOpen, ChevronRight, TrendingUp, Shield, DollarSign, Target, AlertCircle } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const investmentSteps = [
  {
    title: "Set Your Financial Goals",
    description: "Define what you want to achieve with your investments",
    details: [
      "Short-term goals (1-3 years): Emergency fund, vacation, car purchase",
      "Medium-term goals (3-10 years): House down payment, children's education",
      "Long-term goals (10+ years): Retirement, wealth building"
    ]
  },
  {
    title: "Assess Your Risk Tolerance",
    description: "Understand how much risk you can handle",
    details: [
      "Conservative: Prioritize capital preservation over growth",
      "Moderate: Balance between growth and stability",
      "Aggressive: Focus on maximum growth potential"
    ]
  },
  {
    title: "Build an Emergency Fund",
    description: "Save 3-6 months of expenses before investing",
    details: [
      "Keep in high-yield savings account or liquid funds",
      "This ensures you won't need to sell investments during emergencies",
      "Start with ₹1,00,000 and gradually build up"
    ]
  },
  {
    title: "Start with Index Funds/ETFs",
    description: "Begin with diversified, low-cost investments",
    details: [
      "Nifty 50 ETF for large-cap exposure",
      "Nifty Next 50 for mid-cap diversification",
      "International funds for global exposure"
    ]
  },
  {
    title: "Gradually Add Individual Stocks",
    description: "Research and invest in quality companies",
    details: [
      "Start with blue-chip stocks (TCS, Reliance, HDFC Bank)",
      "Never invest more than 5-10% in a single stock",
      "Focus on companies you understand"
    ]
  },
  {
    title: "Regular Monitoring & Rebalancing",
    description: "Review and adjust your portfolio periodically",
    details: [
      "Review portfolio quarterly",
      "Rebalance when allocation drifts >5% from target",
      "Stay disciplined and avoid emotional decisions"
    ]
  }
];

const investmentTypes = [
  {
    name: "Equity Mutual Funds",
    risk: "Medium to High",
    returns: "10-15% annually",
    description: "Professionally managed diversified portfolio of stocks",
    pros: ["Professional management", "Diversification", "SIP options"],
    cons: ["Management fees", "Market risk", "No control over stock selection"]
  },
  {
    name: "ETFs (Exchange Traded Funds)",
    risk: "Medium",
    returns: "8-12% annually",
    description: "Index funds that trade like stocks on exchanges",
    pros: ["Low fees", "Instant diversification", "Liquidity"],
    cons: ["Tracking error", "Brokerage charges", "Limited options in India"]
  },
  {
    name: "Individual Stocks",
    risk: "High",
    returns: "Variable",
    description: "Direct ownership in companies",
    pros: ["High growth potential", "Dividends", "Full control"],
    cons: ["High risk", "Requires research", "Concentration risk"]
  },
  {
    name: "Debt Funds",
    risk: "Low to Medium",
    returns: "6-9% annually",
    description: "Investment in bonds and money market instruments",
    pros: ["Stable returns", "Lower volatility", "Tax efficiency"],
    cons: ["Interest rate risk", "Credit risk", "Lower returns"]
  }
];

export default function InvestmentGuide({ userProfile }) {
  const [currentStep, setCurrentStep] = useState(0);

  const getPersonalizedTip = () => {
    if (!userProfile) return "Complete your profile to get personalized tips!";
    
    const { risk_tolerance, investment_experience, annual_income } = userProfile;
    
    if (investment_experience === 'beginner') {
      return "As a beginner, start with index funds and SIPs. Focus on learning before picking individual stocks.";
    } else if (risk_tolerance === 'conservative') {
      return "With conservative risk tolerance, consider 60% debt funds and 40% equity funds for balanced growth.";
    } else if (annual_income > 1000000) {
      return "With your income level, consider maximizing tax-saving investments like ELSS funds and PPF.";
    }
    
    return "Diversify across asset classes and maintain discipline in your investment approach.";
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-6">
        <BookOpen className="w-6 h-6 text-blue-500" />
        <div>
          <h3 className="text-xl font-semibold text-slate-900">Investment Guide</h3>
          <p className="text-slate-600">Learn how to build wealth through smart investing</p>
        </div>
      </div>

      {userProfile && (
        <Card className="glass-card border-none">
          <CardHeader>
            <CardTitle className="text-slate-600 font-semibold text-lg flex items-center gap-2">
              <Target className="w-5 h-5 text-green-500" />
              Personalized Tip
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-blue-800 font-medium">{getPersonalizedTip()}</p>
            </div>
          </CardContent>
        </Card>
      )}

      <Tabs defaultValue="steps" className="w-full">
        <TabsList className="grid w-full grid-cols-2 glass-card border-none">
          <TabsTrigger value="steps">Step-by-Step Guide</TabsTrigger>
          <TabsTrigger value="types">Investment Types</TabsTrigger>
        </TabsList>
        
        <TabsContent value="steps" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-1">
              <Card className="glass-card border-none">
                <CardHeader>
                  <CardTitle className="text-sm font-semibold text-slate-600">Investment Steps</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {investmentSteps.map((step, index) => (
                    <button
                      key={index}
                      onClick={() => setCurrentStep(index)}
                      className={`w-full text-left p-3 rounded-lg transition-all ${
                        currentStep === index 
                          ? 'bg-blue-50 border border-blue-200 text-blue-900' 
                          : 'hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                          currentStep === index ? 'bg-blue-500 text-white' : 'bg-slate-200 text-slate-600'
                        }`}>
                          {index + 1}
                        </div>
                        <span className="font-medium text-sm">{step.title}</span>
                      </div>
                    </button>
                  ))}
                </CardContent>
              </Card>
            </div>

            <div className="lg:col-span-2">
              <Card className="glass-card border-none">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-blue-500 text-white flex items-center justify-center text-sm font-bold">
                      {currentStep + 1}
                    </div>
                    {investmentSteps[currentStep].title}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-slate-600 mb-4">{investmentSteps[currentStep].description}</p>
                  <ul className="space-y-2">
                    {investmentSteps[currentStep].details.map((detail, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <ChevronRight className="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0" />
                        <span className="text-slate-700">{detail}</span>
                      </li>
                    ))}
                  </ul>
                  
                  <div className="flex gap-3 mt-6">
                    {currentStep > 0 && (
                      <Button 
                        variant="outline" 
                        onClick={() => setCurrentStep(currentStep - 1)}
                      >
                        Previous
                      </Button>
                    )}
                    {currentStep < investmentSteps.length - 1 && (
                      <Button 
                        onClick={() => setCurrentStep(currentStep + 1)}
                        className="wealth-gradient text-white"
                      >
                        Next Step
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>
        
        <TabsContent value="types" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {investmentTypes.map((type, index) => (
              <Card key={index} className="glass-card metric-card border-none">
                <CardHeader>
                  <CardTitle className="text-lg font-bold text-slate-900">{type.name}</CardTitle>
                  <div className="flex gap-2 mt-2">
                    <Badge className="bg-red-100 text-red-700 border-red-200">
                      {type.risk} Risk
                    </Badge>
                    <Badge className="bg-green-100 text-green-700 border-green-200">
                      {type.returns}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-slate-600">{type.description}</p>
                  
                  <div>
                    <h4 className="font-semibold text-green-700 text-sm mb-2">Advantages</h4>
                    <ul className="space-y-1">
                      {type.pros.map((pro, i) => (
                        <li key={i} className="flex items-center gap-2 text-sm">
                          <div className="w-1.5 h-1.5 bg-green-500 rounded-full"></div>
                          <span className="text-slate-700">{pro}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h4 className="font-semibold text-red-700 text-sm mb-2">Considerations</h4>
                    <ul className="space-y-1">
                      {type.cons.map((con, i) => (
                        <li key={i} className="flex items-center gap-2 text-sm">
                          <AlertCircle className="w-3 h-3 text-red-500 flex-shrink-0" />
                          <span className="text-slate-700">{con}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}