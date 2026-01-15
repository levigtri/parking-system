package com.parkingsystem.domain.pattern.state;

import com.parkingsystem.domain.entity.Vehicle;

public interface VehicleState {
    void handleEntry(Vehicle vehicle);
    void handleExit(Vehicle vehicle);
    boolean canExit();
    String getStateName();
}


