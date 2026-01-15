package com.parkingsystem.domain.pattern.strategy;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public interface PricingStrategy {
    BigDecimal calculate(LocalDateTime entryTime, LocalDateTime exitTime, PricingContext context);
    boolean applies(LocalDateTime entryTime, LocalDateTime exitTime, PricingContext context);
}


