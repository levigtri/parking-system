package com.parkingsystem.domain.pattern.strategy;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;

public class DailyPricingStrategy implements PricingStrategy {
    @Override
    public BigDecimal calculate(LocalDateTime entryTime, LocalDateTime exitTime, PricingContext context) {
        long hours = ChronoUnit.HOURS.between(entryTime, exitTime);
        long days = hours / 24;
        long remainingHours = hours % 24;
        
        BigDecimal total = context.getDailyRate().multiply(BigDecimal.valueOf(days));
        if (remainingHours > 0) {
            total = total.add(context.getHourlyRate().multiply(BigDecimal.valueOf(remainingHours)));
        }
        
        return total;
    }
    
    @Override
    public boolean applies(LocalDateTime entryTime, LocalDateTime exitTime, PricingContext context) {
        long hours = ChronoUnit.HOURS.between(entryTime, exitTime);
        return hours >= 24;
    }
}


