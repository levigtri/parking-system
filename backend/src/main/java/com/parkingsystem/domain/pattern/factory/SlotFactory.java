package com.parkingsystem.domain.pattern.factory;

import com.parkingsystem.domain.entity.ParkingSlot;
import com.parkingsystem.domain.entity.SlotType;

import java.util.ArrayList;
import java.util.List;

public class SlotFactory {
    public static List<ParkingSlot> createSlots(int totalSlots, int motoSlots, int largeSlots) {
        List<ParkingSlot> slots = new ArrayList<>();
        int slotNumber = 1;
        
        for (int i = 0; i < motoSlots; i++) {
            slots.add(new ParkingSlot(slotNumber++, SlotType.MOTO));
        }
        
        for (int i = 0; i < largeSlots; i++) {
            slots.add(new ParkingSlot(slotNumber++, SlotType.LARGE));
        }
        
        int regularSlots = totalSlots - motoSlots - largeSlots;
        for (int i = 0; i < regularSlots; i++) {
            slots.add(new ParkingSlot(slotNumber++, SlotType.REGULAR));
        }
        
        return slots;
    }
    
    public static ParkingSlot createSlot(int number, SlotType type) {
        return new ParkingSlot(number, type);
    }
}


