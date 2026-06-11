package com.medicore.hms.dto;

 
 
public class DashboardStatsResponse {

    private long totalPatients;
    private long todayPatients;
    private long admittedPatients;
    private long wardPatients;
    private long operationPatients;
    private long dischargedPatients;
    private long doctorsOnDuty;
    private long presentDoctors;
    private long absentDoctors;
    private long totalDoctors;
    private long bedsOccupied;
    private long totalBeds;
    private String todayRevenue;

    public DashboardStatsResponse(
            long totalPatients,
            long todayPatients,
            long admittedPatients,
            long wardPatients,
            long operationPatients,
            long dischargedPatients,
            long doctorsOnDuty,
            long presentDoctors,
            long absentDoctors,
            long totalDoctors,
            long bedsOccupied,
            long totalBeds,
            String todayRevenue
    ) {
        this.totalPatients = totalPatients;
        this.todayPatients = todayPatients;
        this.admittedPatients = admittedPatients;
        this.wardPatients = wardPatients;
        this.operationPatients = operationPatients;
        this.dischargedPatients = dischargedPatients;
        this.doctorsOnDuty = doctorsOnDuty;
        this.presentDoctors = presentDoctors;
        this.absentDoctors = absentDoctors;
        this.totalDoctors = totalDoctors;
        this.bedsOccupied = bedsOccupied;
        this.totalBeds = totalBeds;
        this.todayRevenue = todayRevenue;
    }

    public long getTotalPatients() {
        return totalPatients;
    }

    public long getTodayPatients() {
        return todayPatients;
    }

    public long getAdmittedPatients() {
        return admittedPatients;
    }

    public long getWardPatients() {
        return wardPatients;
    }

    public long getOperationPatients() {
        return operationPatients;
    }

    public long getDischargedPatients() {
        return dischargedPatients;
    }

    public long getDoctorsOnDuty() {
        return doctorsOnDuty;
    }

    public long getPresentDoctors() {
        return presentDoctors;
    }

    public long getAbsentDoctors() {
        return absentDoctors;
    }

    public long getTotalDoctors() {
        return totalDoctors;
    }

    public long getBedsOccupied() {
        return bedsOccupied;
    }

    public long getTotalBeds() {
        return totalBeds;
    }

    public String getTodayRevenue() {
        return todayRevenue;
    }
}
