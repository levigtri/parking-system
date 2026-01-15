package com.parkingsystem.domain.pattern.strategy;

import java.util.ArrayList;
import java.util.List;

public class PricingStrategyFactory {
    private static final List<PricingStrategy> strategies = new ArrayList<>();
    
    static {
        strategies.add(new DailyPricingStrategy());
        strategies.add(new OvernightPricingStrategy());
        strategies.add(new RegularPricingStrategy());
    }
    
    public static PricingStrategy getStrategy(java.time.LocalDateTime entryTime, 
                                             java.time.LocalDateTime exitTime, 
                                             PricingContext context) {
        for (PricingStrategy strategy : strategies) {
            if (strategy.applies(entryTime, exitTime, context)) {
                return strategy;
            }
        }
        return new RegularPricingStrategy();
    }
}


