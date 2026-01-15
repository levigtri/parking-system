package com.parkingsystem.domain.pattern.facade;

import com.parkingsystem.domain.entity.*;
import com.parkingsystem.domain.pattern.factory.VehicleFactory;
import com.parkingsystem.domain.pattern.state.VehicleStateContext;
import com.parkingsystem.domain.pattern.strategy.PricingContext;
import com.parkingsystem.domain.pattern.strategy.PricingStrategy;
import com.parkingsystem.domain.pattern.strategy.PricingStrategyFactory;
import com.parkingsystem.domain.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
public class ParkingFacade {
    @Autowired
    private VehicleRepository vehicleRepository;
    
    @Autowired
    private ParkingSlotRepository slotRepository;
    
    @Autowired
    private ParkingConfigRepository configRepository;
    
    @Autowired
    private AuditLogRepository auditLogRepository;
    
    @Autowired
    private FinancialTransactionRepository transactionRepository;
    
    @Transactional
    public Vehicle registerEntry(String plate, String model, String color, 
                                VehicleType type, String driverName, User user) {
        Optional<Vehicle> existing = vehicleRepository.findByPlateAndExitTimeIsNull(plate.toUpperCase());
        if (existing.isPresent()) {
            throw new IllegalStateException("Vehicle is already parked");
        }
        
        ParkingConfig config = getConfig();
        List<ParkingSlot> availableSlots = findAvailableSlot(type, config);
        
        if (availableSlots.isEmpty()) {
            throw new IllegalStateException("No available slots");
        }
        
        ParkingSlot slot = availableSlots.get(0);
        Vehicle vehicle = VehicleFactory.createVehicle(plate, model, color, type, driverName);
        vehicle.setSlot(slot);
        
        Vehicle saved = vehicleRepository.save(vehicle);
        
        createAuditLog(user, "ENTRADA", 
            String.format("Vehicle %s (%s) entered slot %d", plate, model, slot.getNumber()));
        
        return saved;
    }
    
    @Transactional
    public Vehicle registerExit(UUID vehicleId, User user) {
        Vehicle vehicle = vehicleRepository.findById(vehicleId)
            .orElseThrow(() -> new IllegalArgumentException("Vehicle not found"));
        
        VehicleStateContext stateContext = new VehicleStateContext(vehicle);
        if (!stateContext.canExit()) {
            throw new IllegalStateException("Vehicle cannot exit");
        }
        
        LocalDateTime exitTime = LocalDateTime.now();
        vehicle.setExitTime(exitTime);
        
        ParkingConfig config = getConfig();
        PricingContext pricingContext = new PricingContext(config.getPricing());
        PricingStrategy strategy = PricingStrategyFactory.getStrategy(
            vehicle.getEntryTime(), exitTime, pricingContext);
        
        BigDecimal amount = strategy.calculate(vehicle.getEntryTime(), exitTime, pricingContext);
        vehicle.setTotalAmount(amount);
        
        Vehicle saved = vehicleRepository.save(vehicle);
        
        FinancialTransaction transaction = new FinancialTransaction();
        transaction.setTimestamp(exitTime);
        transaction.setType(TransactionType.EXIT_PAYMENT);
        transaction.setAmount(amount);
        transaction.setDescription(String.format("Payment for vehicle %s", vehicle.getPlate()));
        transaction.setVehicle(vehicle);
        transaction.setUser(user);
        transactionRepository.save(transaction);
        
        createAuditLog(user, "SAÍDA", 
            String.format("Vehicle %s exited. Amount: R$ %.2f", vehicle.getPlate(), amount));
        
        return saved;
    }
    
    private List<ParkingSlot> findAvailableSlot(VehicleType type, ParkingConfig config) {
        SlotType slotType;
        if (type == VehicleType.MOTO) {
            slotType = SlotType.MOTO;
        } else if (type == VehicleType.SUV || type == VehicleType.CAMINHONETE || type == VehicleType.VAN) {
            slotType = SlotType.LARGE;
        } else {
            slotType = SlotType.REGULAR;
        }
        
        List<ParkingSlot> slots = slotRepository.findAvailableByType(slotType);
        if (slots.isEmpty() && slotType != SlotType.REGULAR) {
            slots = slotRepository.findAvailableByType(SlotType.REGULAR);
        }
        
        return slots;
    }
    
    private ParkingConfig getConfig() {
        return configRepository.findAll().stream()
            .findFirst()
            .orElseThrow(() -> new IllegalStateException("Parking configuration not found"));
    }
    
    private void createAuditLog(User user, String action, String details) {
        AuditLog log = new AuditLog(user, action, details);
        auditLogRepository.save(log);
    }
}

