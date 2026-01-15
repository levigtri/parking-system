package com.parkingsystem.domain.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import java.math.BigDecimal;

@Embeddable
public class PricingConfig {
    @Column(name = "hourly_rate", nullable = false, precision = 10, scale = 2)
    private BigDecimal hourlyRate;
    
    @Column(name = "fraction_rate", nullable = false, precision = 10, scale = 2)
    private BigDecimal fractionRate;
    
    @Column(name = "fraction_minutes", nullable = false)
    private Integer fractionMinutes;
    
    @Column(name = "daily_rate", nullable = false, precision = 10, scale = 2)
    private BigDecimal dailyRate;
    
    @Column(name = "overnight_rate", nullable = false, precision = 10, scale = 2)
    private BigDecimal overnightRate;
    
    @Column(name = "overnight_start_hour", nullable = false)
    private Integer overnightStartHour;
    
    @Column(name = "overnight_end_hour", nullable = false)
    private Integer overnightEndHour;
    
    public PricingConfig() {}
    
    public BigDecimal getHourlyRate() {
        return hourlyRate;
    }
    
    public void setHourlyRate(BigDecimal hourlyRate) {
        this.hourlyRate = hourlyRate;
    }
    
    public BigDecimal getFractionRate() {
        return fractionRate;
    }
    
    public void setFractionRate(BigDecimal fractionRate) {
        this.fractionRate = fractionRate;
    }
    
    public Integer getFractionMinutes() {
        return fractionMinutes;
    }
    
    public void setFractionMinutes(Integer fractionMinutes) {
        this.fractionMinutes = fractionMinutes;
    }
    
    public BigDecimal getDailyRate() {
        return dailyRate;
    }
    
    public void setDailyRate(BigDecimal dailyRate) {
        this.dailyRate = dailyRate;
    }
    
    public BigDecimal getOvernightRate() {
        return overnightRate;
    }
    
    public void setOvernightRate(BigDecimal overnightRate) {
        this.overnightRate = overnightRate;
    }
    
    public Integer getOvernightStartHour() {
        return overnightStartHour;
    }
    
    public void setOvernightStartHour(Integer overnightStartHour) {
        this.overnightStartHour = overnightStartHour;
    }
    
    public Integer getOvernightEndHour() {
        return overnightEndHour;
    }
    
    public void setOvernightEndHour(Integer overnightEndHour) {
        this.overnightEndHour = overnightEndHour;
    }
}


