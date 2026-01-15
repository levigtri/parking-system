package com.parkingsystem.application.controller;

import com.parkingsystem.application.dto.CreateVehicleRequest;
import com.parkingsystem.domain.entity.User;
import com.parkingsystem.domain.entity.Vehicle;
import com.parkingsystem.domain.pattern.facade.ParkingFacade;
import com.parkingsystem.domain.repository.UserRepository;
import com.parkingsystem.domain.repository.VehicleRepository;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/vehicles")
public class VehicleController {
    @Autowired
    private VehicleRepository vehicleRepository;
    
    @Autowired
    private ParkingFacade parkingFacade;
    
    @Autowired
    private UserRepository userRepository;
    
    @GetMapping
    public ResponseEntity<List<Vehicle>> getAllVehicles() {
        return ResponseEntity.ok(vehicleRepository.findAll());
    }
    
    @GetMapping("/active")
    public ResponseEntity<List<Vehicle>> getActiveVehicles() {
        return ResponseEntity.ok(vehicleRepository.findActiveVehicles());
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<Vehicle> getVehicleById(@PathVariable UUID id) {
        return vehicleRepository.findById(id)
            .map(ResponseEntity::ok)
            .orElse(ResponseEntity.notFound().build());
    }
    
    @PostMapping
    public ResponseEntity<Vehicle> createVehicle(@Valid @RequestBody CreateVehicleRequest request,
                                                Authentication authentication) {
        User user = userRepository.findByUsername(authentication.getName())
            .orElseThrow(() -> new IllegalArgumentException("User not found"));
        Vehicle vehicle = parkingFacade.registerEntry(
            request.getPlate(),
            request.getModel(),
            request.getColor(),
            request.getType(),
            request.getDriverName(),
            user
        );
        return ResponseEntity.ok(vehicle);
    }
    
    @PostMapping("/{id}/exit")
    public ResponseEntity<Vehicle> exitVehicle(@PathVariable UUID id,
                                               Authentication authentication) {
        User user = userRepository.findByUsername(authentication.getName())
            .orElseThrow(() -> new IllegalArgumentException("User not found"));
        Vehicle vehicle = parkingFacade.registerExit(id, user);
        return ResponseEntity.ok(vehicle);
    }
    
    @GetMapping("/history")
    public ResponseEntity<List<Vehicle>> getVehicleHistory(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate) {
        if (startDate != null && endDate != null) {
            return ResponseEntity.ok(vehicleRepository.findByDateRange(startDate, endDate));
        }
        return ResponseEntity.ok(vehicleRepository.findAll());
    }
}

