package com.parkingsystem.domain.repository;

import com.parkingsystem.domain.entity.ParkingConfig;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ParkingConfigRepository extends JpaRepository<ParkingConfig, Long> {
}


