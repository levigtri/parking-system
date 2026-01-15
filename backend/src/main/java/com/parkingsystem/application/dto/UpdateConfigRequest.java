package com.parkingsystem.application.dto;

import com.parkingsystem.domain.entity.PricingConfig;
import jakarta.validation.Valid;

public class UpdateConfigRequest {
    private Integer totalSlots;
    private Integer motoSlots;
    private Integer largeSlots;
    
    @Valid
    private PricingConfig pricing;
    
    public UpdateConfigRequest() {}
    
    public Integer getTotalSlots() {
        return totalSlots;
    }
    
    public void setTotalSlots(Integer totalSlots) {
        this.totalSlots = totalSlots;
    }
    
    public Integer getMotoSlots() {
        return motoSlots;
    }
    
    public void setMotoSlots(Integer motoSlots) {
        this.motoSlots = motoSlots;
    }
    
    public Integer getLargeSlots() {
        return largeSlots;
    }
    
    public void setLargeSlots(Integer largeSlots) {
        this.largeSlots = largeSlots;
    }
    
    public PricingConfig getPricing() {
        return pricing;
    }
    
    public void setPricing(PricingConfig pricing) {
        this.pricing = pricing;
    }
}


