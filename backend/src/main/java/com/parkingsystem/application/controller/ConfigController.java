package com.parkingsystem.application.controller;

import com.parkingsystem.application.dto.UpdateConfigRequest;
import com.parkingsystem.domain.entity.ParkingConfig;
import com.parkingsystem.domain.entity.ParkingSlot;
import com.parkingsystem.domain.repository.ParkingConfigRepository;
import com.parkingsystem.domain.repository.ParkingSlotRepository;
import jakarta.transaction.Transactional;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/config")
public class ConfigController {

    @Autowired
    private ParkingConfigRepository configRepository;

    @Autowired
    private ParkingSlotRepository slotRepository;

    @GetMapping
    public ResponseEntity<ParkingConfig> getConfig() {
        return configRepository.findAll()
                .stream()
                .findFirst()
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping
    @Transactional
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN','ROLE_OPERATOR')")
    public ResponseEntity<?> updateConfig(
            @Valid @RequestBody UpdateConfigRequest request) {

        ParkingConfig config = configRepository.findAll()
                .stream()
                .findFirst()
                .orElse(new ParkingConfig());

        if (request.getTotalSlots() != null)
            config.setTotalSlots(request.getTotalSlots());

        if (request.getMotoSlots() != null)
            config.setMotoSlots(request.getMotoSlots());

        if (request.getLargeSlots() != null)
            config.setLargeSlots(request.getLargeSlots());

        if (request.getPricing() != null)
            config.setPricing(request.getPricing());

        ParkingConfig saved = configRepository.save(config);

        if (request.getTotalSlots() != null ||
                request.getMotoSlots() != null ||
                request.getLargeSlots() != null) {
            ajustarVagas(saved);
        }

        return ResponseEntity.ok(saved);
    }

    private void ajustarVagas(ParkingConfig config) {

        List<ParkingSlot> ocupadas = slotRepository.findOccupiedSlots();

        if (!ocupadas.isEmpty()) {
            throw new IllegalStateException(
                    "Não é possível alterar as vagas enquanto houver veículos estacionados");
        }

        List<ParkingSlot> todas = slotRepository.findAll();
        todas.sort((a, b) -> a.getNumber().compareTo(b.getNumber()));

        int totalSolicitado = config.getTotalSlots();
        int motoSlots = config.getMotoSlots();
        int largeSlots = config.getLargeSlots();

        for (int i = 0; i < Math.max(todas.size(), totalSolicitado); i++) {
            int number = i + 1;
            com.parkingsystem.domain.entity.SlotType type;

            if (number <= motoSlots) {
                type = com.parkingsystem.domain.entity.SlotType.MOTO;
            } else if (number <= motoSlots + largeSlots) {
                type = com.parkingsystem.domain.entity.SlotType.LARGE;
            } else {
                type = com.parkingsystem.domain.entity.SlotType.REGULAR;
            }

            if (i < todas.size()) {
                ParkingSlot slot = todas.get(i);
                slot.setActive(number <= totalSolicitado);
                slot.setType(type);
                slotRepository.save(slot);
            } else if (number <= totalSolicitado) {
                ParkingSlot novo = new ParkingSlot(number, type);
                slotRepository.save(novo);
            }
        }
    }
}
