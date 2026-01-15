package com.parkingsystem.domain.pattern.template;

import com.parkingsystem.domain.entity.Vehicle;
import java.time.LocalDateTime;
import java.util.List;

public abstract class ReportTemplate {
    public final ReportData generateReport(LocalDateTime startDate, LocalDateTime endDate) {
        List<Vehicle> vehicles = fetchVehicles(startDate, endDate);
        ReportData data = processData(vehicles);
        return formatReport(data);
    }
    
    protected abstract List<Vehicle> fetchVehicles(LocalDateTime startDate, LocalDateTime endDate);
    
    protected abstract ReportData processData(List<Vehicle> vehicles);
    
    protected ReportData formatReport(ReportData data) {
        return data;
    }
    
    public static class ReportData {
        private int totalEntries;
        private int totalExits;
        private double totalRevenue;
        private double averageStayMinutes;
        private List<Vehicle> vehicles;
        
        public ReportData() {}
        
        public int getTotalEntries() {
            return totalEntries;
        }
        
        public void setTotalEntries(int totalEntries) {
            this.totalEntries = totalEntries;
        }
        
        public int getTotalExits() {
            return totalExits;
        }
        
        public void setTotalExits(int totalExits) {
            this.totalExits = totalExits;
        }
        
        public double getTotalRevenue() {
            return totalRevenue;
        }
        
        public void setTotalRevenue(double totalRevenue) {
            this.totalRevenue = totalRevenue;
        }
        
        public double getAverageStayMinutes() {
            return averageStayMinutes;
        }
        
        public void setAverageStayMinutes(double averageStayMinutes) {
            this.averageStayMinutes = averageStayMinutes;
        }
        
        public List<Vehicle> getVehicles() {
            return vehicles;
        }
        
        public void setVehicles(List<Vehicle> vehicles) {
            this.vehicles = vehicles;
        }
    }
}


