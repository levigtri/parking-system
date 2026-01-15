package com.parkingsystem.application.controller;

import com.parkingsystem.domain.entity.ParkingSlot;
import com.parkingsystem.domain.repository.ParkingSlotRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/slots")
public class ParkingSlotController {
    @Autowired
    private ParkingSlotRepository slotRepository;
    
    @GetMapping
    public ResponseEntity<List<ParkingSlot>> getAllSlots() {
        return ResponseEntity.ok(slotRepository.findAll());
    }
    
    @GetMapping("/available")
    public ResponseEntity<List<ParkingSlot>> getAvailableSlots() {
        return ResponseEntity.ok(slotRepository.findAvailableSlots());
    }
    
    @GetMapping("/occupied")
    public ResponseEntity<List<ParkingSlot>> getOccupiedSlots() {
        return ResponseEntity.ok(slotRepository.findOccupiedSlots());
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<ParkingSlot> getSlotById(@PathVariable UUID id) {
        return slotRepository.findById(id)
            .map(ResponseEntity::ok)
            .orElse(ResponseEntity.notFound().build());
    }
}


