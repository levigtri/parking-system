package com.parkingsystem.domain.repository;

import com.parkingsystem.domain.entity.ParkingSlot;
import com.parkingsystem.domain.entity.SlotType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface ParkingSlotRepository extends JpaRepository<ParkingSlot, UUID> {

    Optional<ParkingSlot> findByNumber(Integer number);

    List<ParkingSlot> findByActiveTrue();

    @Query("""
                SELECT DISTINCT s
                FROM ParkingSlot s
                LEFT JOIN FETCH s.vehicles v
                WHERE s.active = true AND NOT EXISTS (
                    SELECT 1 FROM Vehicle v2
                    WHERE v2.slot = s AND v2.exitTime IS NULL
                )
                ORDER BY s.number
            """)
    List<ParkingSlot> findAvailableSlots();

    @Query("""
                SELECT DISTINCT s
                FROM ParkingSlot s
                LEFT JOIN FETCH s.vehicles v
                WHERE s.active = true AND EXISTS (
                    SELECT 1 FROM Vehicle v2
                    WHERE v2.slot = s AND v2.exitTime IS NULL
                )
                ORDER BY s.number
            """)
    List<ParkingSlot> findOccupiedSlots();

    @Query("""
                SELECT DISTINCT s
                FROM ParkingSlot s
                LEFT JOIN FETCH s.vehicles v
                ORDER BY s.number
            """)
    @Override
    List<ParkingSlot> findAll();

    @Query("""
                SELECT DISTINCT s
                FROM ParkingSlot s
                LEFT JOIN FETCH s.vehicles v
                WHERE s.active = true AND s.type = :type
                ORDER BY s.number
            """)
    List<ParkingSlot> findByType(@Param("type") SlotType type);

    @Query("""
                SELECT DISTINCT s
                FROM ParkingSlot s
                LEFT JOIN FETCH s.vehicles v
                WHERE s.active = true
                  AND s.type = :type
                  AND NOT EXISTS (
                    SELECT 1 FROM Vehicle v2
                    WHERE v2.slot = s AND v2.exitTime IS NULL
                  )
                ORDER BY s.number
            """)
    List<ParkingSlot> findAvailableByType(@Param("type") SlotType type);
}
