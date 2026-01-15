package com.parkingsystem.application.dto;

public class StatsResponse {
    private int entries;
    private int exits;
    private double revenue;
    private double occupancy;
    
    public StatsResponse() {}
    
    public StatsResponse(int entries, int exits, double revenue, double occupancy) {
        this.entries = entries;
        this.exits = exits;
        this.revenue = revenue;
        this.occupancy = occupancy;
    }
    
    public int getEntries() {
        return entries;
    }
    
    public void setEntries(int entries) {
        this.entries = entries;
    }
    
    public int getExits() {
        return exits;
    }
    
    public void setExits(int exits) {
        this.exits = exits;
    }
    
    public double getRevenue() {
        return revenue;
    }
    
    public void setRevenue(double revenue) {
        this.revenue = revenue;
    }
    
    public double getOccupancy() {
        return occupancy;
    }
    
    public void setOccupancy(double occupancy) {
        this.occupancy = occupancy;
    }
}


