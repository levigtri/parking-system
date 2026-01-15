package com.parkingsystem.domain.pattern.strategy;

import com.parkingsystem.domain.entity.PricingConfig;
import java.math.BigDecimal;

public class PricingContext {
    private BigDecimal hourlyRate;
    private BigDecimal fractionRate;
    private Integer fractionMinutes;
    private BigDecimal dailyRate;
    private BigDecimal overnightRate;
    private Integer overnightStartHour;
    private Integer overnightEndHour;
    
    public PricingContext(PricingConfig pricing) {
        this.hourlyRate = pricing.getHourlyRate();
        this.fractionRate = pricing.getFractionRate();
        this.fractionMinutes = pricing.getFractionMinutes();
        this.dailyRate = pricing.getDailyRate();
        this.overnightRate = pricing.getOvernightRate();
        this.overnightStartHour = pricing.getOvernightStartHour();
        this.overnightEndHour = pricing.getOvernightEndHour();
    }
    
    public BigDecimal getHourlyRate() {
        return hourlyRate;
    }
    
    public BigDecimal getFractionRate() {
        return fractionRate;
    }
    
    public Integer getFractionMinutes() {
        return fractionMinutes;
    }
    
    public BigDecimal getDailyRate() {
        return dailyRate;
    }
    
    public BigDecimal getOvernightRate() {
        return overnightRate;
    }
    
    public Integer getOvernightStartHour() {
        return overnightStartHour;
    }
    
    public Integer getOvernightEndHour() {
        return overnightEndHour;
    }
}


