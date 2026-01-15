package com.parkingsystem.domain.pattern.state;

import com.parkingsystem.domain.entity.Vehicle;

public class VehicleStateContext {
    private VehicleState currentState;
    
    public VehicleStateContext(Vehicle vehicle) {
        if (vehicle.getExitTime() == null) {
            this.currentState = new ParkedState();
        } else {
            this.currentState = new ExitedState();
        }
    }
    
    public void setState(VehicleState state) {
        this.currentState = state;
    }
    
    public VehicleState getCurrentState() {
        return currentState;
    }
    
    public void handleEntry(Vehicle vehicle) {
        currentState.handleEntry(vehicle);
    }
    
    public void handleExit(Vehicle vehicle) {
        currentState.handleExit(vehicle);
    }
    
    public boolean canExit() {
        return currentState.canExit();
    }
}


