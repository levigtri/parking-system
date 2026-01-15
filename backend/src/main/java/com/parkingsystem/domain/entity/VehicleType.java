package com.parkingsystem.domain.entity;
import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonValue;

public enum VehicleType {
    MOTO,
    CARRO,
    SUV,
    CAMINHONETE,
    VAN;

    @JsonValue
    public String toJson() {
        return name().toLowerCase();
    }

    @JsonCreator
    public static VehicleType fromString(String value) {
        return VehicleType.valueOf(value.toUpperCase());
    }
}

