package com.parkingsystem.domain.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;

import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "parking_slots")
public class ParkingSlot {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false, unique = true)
    private Integer number;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private SlotType type;

    @Column(nullable = false)
    private boolean active = true;

    @OneToMany(mappedBy = "slot", fetch = FetchType.LAZY)
    @JsonIgnore
    private List<Vehicle> vehicles;

    public ParkingSlot() {
    }

    public ParkingSlot(Integer number, SlotType type) {
        this.number = number;
        this.type = type;
        this.active = true;
    }

    public UUID getId() {
        return id;
    }

    public Integer getNumber() {
        return number;
    }

    public void setNumber(Integer number) {
        this.number = number;
    }

    public SlotType getType() {
        return type;
    }

    public void setType(SlotType type) {
        this.type = type;
    }

    public boolean isActive() {
        return active;
    }

    public void setActive(boolean active) {
        this.active = active;
    }

    public boolean isOccupied() {
        return getVehicleId() != null;
    }

    public UUID getVehicleId() {
        if (vehicles == null || vehicles.isEmpty())
            return null;
        return vehicles.stream()
                .filter(v -> v.getExitTime() == null)
                .findFirst()
                .map(Vehicle::getId)
                .orElse(null);
    }
}
