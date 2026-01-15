package com.parkingsystem.domain.entity;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonValue;

public enum SlotType {
    REGULAR,
    MOTO,
    LARGE;

    @JsonValue
    public String toJson() {
        return name().toLowerCase();
    }

    @JsonCreator
    public static SlotType fromString(String value) {
        return SlotType.valueOf(value.toUpperCase());
    }
}

