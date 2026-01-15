package com.parkingsystem.domain.pattern.factory;

import com.parkingsystem.domain.entity.Vehicle;
import com.parkingsystem.domain.entity.VehicleType;

import java.time.LocalDateTime;

public class VehicleFactory {
    public static Vehicle createVehicle(String plate, String model, String color, 
                                       VehicleType type, String driverName) {
        Vehicle vehicle = new Vehicle();
        vehicle.setPlate(plate.toUpperCase());
        vehicle.setModel(model);
        vehicle.setColor(color);
        vehicle.setType(type);
        vehicle.setDriverName(driverName);
        vehicle.setEntryTime(LocalDateTime.now());
        return vehicle;
    }
}


