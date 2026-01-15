package com.parkingsystem.application.dto;

import jakarta.validation.constraints.NotNull;
import java.time.LocalDateTime;

public class CalculateAmountRequest {
    @NotNull
    private LocalDateTime entryTime;
    
    @NotNull
    private LocalDateTime exitTime;
    
    public CalculateAmountRequest() {}
    
    public LocalDateTime getEntryTime() {
        return entryTime;
    }
    
    public void setEntryTime(LocalDateTime entryTime) {
        this.entryTime = entryTime;
    }
    
    public LocalDateTime getExitTime() {
        return exitTime;
    }
    
    public void setExitTime(LocalDateTime exitTime) {
        this.exitTime = exitTime;
    }
}


