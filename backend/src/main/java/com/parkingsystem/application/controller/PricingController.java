package com.parkingsystem.application.controller;

import com.parkingsystem.application.dto.CalculateAmountRequest;
import com.parkingsystem.domain.entity.ParkingConfig;
import com.parkingsystem.domain.pattern.strategy.PricingContext;
import com.parkingsystem.domain.pattern.strategy.PricingStrategy;
import com.parkingsystem.domain.pattern.strategy.PricingStrategyFactory;
import com.parkingsystem.domain.repository.ParkingConfigRepository;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/pricing")
public class PricingController {
    @Autowired
    private ParkingConfigRepository configRepository;
    
    @PostMapping("/calculate")
    public ResponseEntity<Map<String, Object>> calculateAmount(@Valid @RequestBody CalculateAmountRequest request) {
        ParkingConfig config = configRepository.findAll().stream()
            .findFirst()
            .orElseThrow(() -> new IllegalStateException("Parking configuration not found"));
        
        PricingContext pricingContext = new PricingContext(config.getPricing());
        PricingStrategy strategy = PricingStrategyFactory.getStrategy(
            request.getEntryTime(),
            request.getExitTime(),
            pricingContext
        );
        
        BigDecimal amount = strategy.calculate(request.getEntryTime(), request.getExitTime(), pricingContext);
        
        Map<String, Object> response = new HashMap<>();
        response.put("amount", amount);
        return ResponseEntity.ok(response);
    }
}


