package com.parkingsystem.domain.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "parking_config")
public class ParkingConfig {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "total_slots", nullable = false)
    private Integer totalSlots;

    @Column(name = "moto_slots", nullable = false)
    private Integer motoSlots;

    @Column(name = "large_slots", nullable = false)
    private Integer largeSlots;

    @Embedded
    private PricingConfig pricing;

    public ParkingConfig() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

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
