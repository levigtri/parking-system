package com.parkingsystem.domain.repository;

import com.parkingsystem.domain.entity.Vehicle;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface VehicleRepository extends JpaRepository<Vehicle, UUID> {
    @Query("SELECT DISTINCT v FROM Vehicle v LEFT JOIN FETCH v.slot WHERE v.plate = :plate AND v.exitTime IS NULL")
    Optional<Vehicle> findByPlateAndExitTimeIsNull(String plate);
    
    @Query("SELECT DISTINCT v FROM Vehicle v LEFT JOIN FETCH v.slot WHERE v.exitTime IS NULL")
    List<Vehicle> findActiveVehicles();
    
    @Query("SELECT DISTINCT v FROM Vehicle v LEFT JOIN FETCH v.slot")
    @Override
    List<Vehicle> findAll();
    
    @Query("SELECT DISTINCT v FROM Vehicle v LEFT JOIN FETCH v.slot WHERE v.entryTime >= :startDate AND v.entryTime <= :endDate")
    List<Vehicle> findByDateRange(LocalDateTime startDate, LocalDateTime endDate);
    
    @Query("SELECT DISTINCT v FROM Vehicle v LEFT JOIN FETCH v.slot WHERE v.entryTime >= :startDate AND v.entryTime <= :endDate AND v.exitTime IS NOT NULL")
    List<Vehicle> findCompletedByDateRange(LocalDateTime startDate, LocalDateTime endDate);
}

