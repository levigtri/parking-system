package com.parkingsystem.domain.repository;

import com.parkingsystem.domain.entity.FinancialTransaction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Repository
public interface FinancialTransactionRepository extends JpaRepository<FinancialTransaction, UUID> {
    @Query("SELECT SUM(t.amount) FROM FinancialTransaction t WHERE t.timestamp >= :startDate AND t.timestamp <= :endDate AND t.type = 'EXIT_PAYMENT'")
    Double sumRevenueByDateRange(LocalDateTime startDate, LocalDateTime endDate);
    
    List<FinancialTransaction> findByTimestampBetween(LocalDateTime startDate, LocalDateTime endDate);
}


