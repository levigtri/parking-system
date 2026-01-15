package com.parkingsystem.application.controller;

import com.parkingsystem.application.dto.StatsResponse;
import com.parkingsystem.domain.entity.ParkingConfig;
import com.parkingsystem.domain.entity.Vehicle;
import com.parkingsystem.domain.repository.FinancialTransactionRepository;
import com.parkingsystem.domain.repository.ParkingConfigRepository;
import com.parkingsystem.domain.repository.ParkingSlotRepository;
import com.parkingsystem.domain.repository.VehicleRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;

@RestController
@RequestMapping("/api/stats")
public class StatsController {
    @Autowired
    private VehicleRepository vehicleRepository;
    
    @Autowired
    private ParkingSlotRepository slotRepository;
    
    @Autowired
    private ParkingConfigRepository configRepository;
    
    @Autowired
    private FinancialTransactionRepository transactionRepository;
    
    @GetMapping("/today")
    public ResponseEntity<StatsResponse> getTodayStats() {
        LocalDate today = LocalDate.now();
        LocalDateTime startOfDay = today.atStartOfDay();
        LocalDateTime endOfDay = today.atTime(LocalTime.MAX);
        
        List<Vehicle> todayVehicles = vehicleRepository.findByDateRange(startOfDay, endOfDay);
        int entries = todayVehicles.size();
        int exits = (int) todayVehicles.stream().filter(v -> v.getExitTime() != null).count();
        
        Double revenue = transactionRepository.sumRevenueByDateRange(startOfDay, endOfDay);
        if (revenue == null) revenue = 0.0;
        
        ParkingConfig config = configRepository.findAll().stream().findFirst().orElse(null);
        double occupancy = 0.0;
        if (config != null) {
            long occupiedSlots = slotRepository.findOccupiedSlots().size();
            occupancy = (occupiedSlots * 100.0) / config.getTotalSlots();
        }
        
        StatsResponse response = new StatsResponse(entries, exits, revenue, occupancy);
        return ResponseEntity.ok(response);
    }
}


