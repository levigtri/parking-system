package com.parkingsystem.domain.pattern.state;

import com.parkingsystem.domain.entity.Vehicle;

public class ExitedState implements VehicleState {
    @Override
    public void handleEntry(Vehicle vehicle) {
        throw new IllegalStateException("Vehicle has already exited");
    }
    
    @Override
    public void handleExit(Vehicle vehicle) {
        throw new IllegalStateException("Vehicle has already exited");
    }
    
    @Override
    public boolean canExit() {
        return false;
    }
    
    @Override
    public String getStateName() {
        return "EXITED";
    }
}


