package com.parkingsystem.domain.pattern.strategy;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;

public class RegularPricingStrategy implements PricingStrategy {
    @Override
    public BigDecimal calculate(LocalDateTime entryTime, LocalDateTime exitTime, PricingContext context) {
        long totalMinutes = ChronoUnit.MINUTES.between(entryTime, exitTime);
        long fullHours = totalMinutes / 60;
        long remainingMinutes = totalMinutes % 60;
        
        BigDecimal hoursCost = context.getHourlyRate().multiply(BigDecimal.valueOf(fullHours));
        
        if (remainingMinutes > 0) {
            long fractions = (long) Math.ceil((double) remainingMinutes / context.getFractionMinutes());
            BigDecimal fractionsCost = context.getFractionRate().multiply(BigDecimal.valueOf(fractions));
            hoursCost = hoursCost.add(fractionsCost);
        }
        
        return hoursCost.setScale(2, RoundingMode.HALF_UP);
    }
    
    @Override
    public boolean applies(LocalDateTime entryTime, LocalDateTime exitTime, PricingContext context) {
        return true;
    }
}


