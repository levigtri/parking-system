package com.parkingsystem.domain.pattern.state;

import com.parkingsystem.domain.entity.Vehicle;

public class ParkedState implements VehicleState {
    @Override
    public void handleEntry(Vehicle vehicle) {
        throw new IllegalStateException("Vehicle is already parked");
    }
    
    @Override
    public void handleExit(Vehicle vehicle) {
    }
    
    @Override
    public boolean canExit() {
        return true;
    }
    
    @Override
    public String getStateName() {
        return "PARKED";
    }
}


