package com.parkingsystem.application.controller;

import com.parkingsystem.domain.entity.AuditLog;
import com.parkingsystem.domain.repository.AuditLogRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/logs")
public class AuditLogController {
    @Autowired
    private AuditLogRepository auditLogRepository;
    
    @GetMapping
    public ResponseEntity<List<AuditLog>> getLogs(@RequestParam(defaultValue = "100") int limit) {
        Pageable pageable = PageRequest.of(0, limit);
        Page<AuditLog> page = auditLogRepository.findAllByOrderByTimestampDesc(pageable);
        return ResponseEntity.ok(page.getContent());
    }
}


