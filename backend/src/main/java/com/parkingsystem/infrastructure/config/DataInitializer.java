package com.parkingsystem.infrastructure.config;

import com.parkingsystem.domain.entity.*;
import com.parkingsystem.domain.pattern.factory.SlotFactory;
import com.parkingsystem.domain.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.List;

@Component
public class DataInitializer implements CommandLineRunner {
    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ParkingConfigRepository configRepository;

    @Autowired
    private ParkingSlotRepository slotRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        if (userRepository.count() == 0) {
            User admin = new User();
            admin.setUsername("admin");
            admin.setPassword(passwordEncoder.encode("admin123"));
            admin.setName("Administrador");
            admin.setRole(UserRole.ROLE_ADMIN);
            admin.setActive(true);
            userRepository.save(admin);

            User operator = new User();
            operator.setUsername("operador");
            operator.setPassword(passwordEncoder.encode("operador123"));
            operator.setName("Operador");
            operator.setRole(UserRole.ROLE_OPERATOR);
            operator.setActive(true);
            userRepository.save(operator);
        }

        if (configRepository.count() == 0) {
            ParkingConfig config = new ParkingConfig();
            config.setTotalSlots(50);
            config.setMotoSlots(10);
            config.setLargeSlots(5);

            PricingConfig pricing = new PricingConfig();
            pricing.setHourlyRate(new BigDecimal("10.00"));
            pricing.setFractionRate(new BigDecimal("3.00"));
            pricing.setFractionMinutes(15);
            pricing.setDailyRate(new BigDecimal("50.00"));
            pricing.setOvernightRate(new BigDecimal("30.00"));
            pricing.setOvernightStartHour(22);
            pricing.setOvernightEndHour(6);

            config.setPricing(pricing);
            configRepository.save(config);

            List<ParkingSlot> slots = SlotFactory.createSlots(50, 10, 5);
            slotRepository.saveAll(slots);
        }
    }
}
