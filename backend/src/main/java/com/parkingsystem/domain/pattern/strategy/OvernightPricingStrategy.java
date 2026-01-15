package com.parkingsystem.domain.pattern.strategy;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;

public class OvernightPricingStrategy implements PricingStrategy {
    @Override
    public BigDecimal calculate(LocalDateTime entryTime, LocalDateTime exitTime, PricingContext context) {
        return context.getOvernightRate();
    }
    
    @Override
    public boolean applies(LocalDateTime entryTime, LocalDateTime exitTime, PricingContext context) {
        int entryHour = entryTime.getHour();
        int exitHour = exitTime.getHour();
        long hours = ChronoUnit.HOURS.between(entryTime, exitTime);
        
        boolean entryOvernight = entryHour >= context.getOvernightStartHour() || 
                                entryHour < context.getOvernightEndHour();
        boolean exitOvernight = exitHour >= context.getOvernightStartHour() || 
                                exitHour < context.getOvernightEndHour();
        
        return (entryOvernight || exitOvernight) && hours <= 12;
    }
}


