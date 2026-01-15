package com.parkingsystem.domain.repository;

import com.parkingsystem.domain.entity.AuditLog;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.UUID;

@Repository
public interface AuditLogRepository extends JpaRepository<AuditLog, UUID> {
    @Query("SELECT DISTINCT a FROM AuditLog a LEFT JOIN FETCH a.user ORDER BY a.timestamp DESC")
    Page<AuditLog> findAllByOrderByTimestampDesc(Pageable pageable);
}

