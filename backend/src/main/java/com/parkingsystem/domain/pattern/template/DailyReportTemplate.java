package com.parkingsystem.domain.pattern.template;

import com.parkingsystem.domain.entity.Vehicle;
import com.parkingsystem.domain.repository.VehicleRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Component
public class DailyReportTemplate extends ReportTemplate {
    @Autowired
    private VehicleRepository vehicleRepository;
    
    @Override
    protected List<Vehicle> fetchVehicles(LocalDateTime startDate, LocalDateTime endDate) {
        return vehicleRepository.findByDateRange(startDate, endDate);
    }
    
    @Override
    protected ReportData processData(List<Vehicle> vehicles) {
        ReportData data = new ReportData();
        data.setTotalEntries(vehicles.size());
        
        List<Vehicle> completed = vehicles.stream()
            .filter(v -> v.getExitTime() != null)
            .toList();
        
        data.setTotalExits(completed.size());
        
        double revenue = completed.stream()
            .filter(v -> v.getTotalAmount() != null)
            .mapToDouble(v -> v.getTotalAmount().doubleValue())
            .sum();
        data.setTotalRevenue(revenue);
        
        if (!completed.isEmpty()) {
            double totalMinutes = completed.stream()
                .mapToLong(v -> ChronoUnit.MINUTES.between(v.getEntryTime(), v.getExitTime()))
                .sum();
            data.setAverageStayMinutes(totalMinutes / completed.size());
        }
        
        data.setVehicles(vehicles);
        return data;
    }
}


