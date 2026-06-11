package com.medicore.hms.dto;

import java.math.BigDecimal;
 
public class FinanceBillRequest {

    public Long patientId;
    public String patient;
    public String services;
    public BigDecimal amount;
    public String mode;
    public String status;
    public String incomeSource;
}
