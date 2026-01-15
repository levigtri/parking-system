package com.parkingsystem.application.controller;

import com.parkingsystem.domain.pattern.template.DailyReportTemplate;
import com.parkingsystem.domain.pattern.template.ReportTemplate;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/reports")
public class ReportController {
    @Autowired
    private DailyReportTemplate dailyReportTemplate;
    
    @GetMapping("/daily")
    public ResponseEntity<Map<String, Object>> getDailyReport(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        if (date == null) {
            date = LocalDate.now();
        }
        
        LocalDateTime startOfDay = date.atStartOfDay();
        LocalDateTime endOfDay = date.atTime(LocalTime.MAX);
        
        ReportTemplate.ReportData data = dailyReportTemplate.generateReport(startOfDay, endOfDay);
        
        Map<String, Object> response = new HashMap<>();
        response.put("date", date.toString());
        response.put("totalEntries", data.getTotalEntries());
        response.put("totalExits", data.getTotalExits());
        response.put("totalRevenue", data.getTotalRevenue());
        response.put("averageStayMinutes", data.getAverageStayMinutes());
        response.put("vehicles", data.getVehicles());
        
        return ResponseEntity.ok(response);
    }
}


