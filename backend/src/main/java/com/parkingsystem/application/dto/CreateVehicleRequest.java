package com.parkingsystem.application.dto;

import com.parkingsystem.domain.entity.VehicleType;
import jakarta.validation.constraints.NotBlank;

public class CreateVehicleRequest {
    @NotBlank
    private String plate;
    
    @NotBlank
    private String model;
    
    @NotBlank
    private String color;
    
    private VehicleType type;
    
    private String driverName;
    
    public CreateVehicleRequest() {}
    
    public String getPlate() {
        return plate;
    }
    
    public void setPlate(String plate) {
        this.plate = plate;
    }
    
    public String getModel() {
        return model;
    }
    
    public void setModel(String model) {
        this.model = model;
    }
    
    public String getColor() {
        return color;
    }
    
    public void setColor(String color) {
        this.color = color;
    }
    
    public VehicleType getType() {
        return type;
    }
    
    public void setType(VehicleType type) {
        this.type = type;
    }
    
    public String getDriverName() {
        return driverName;
    }
    
    public void setDriverName(String driverName) {
        this.driverName = driverName;
    }
}


