package com.medicore.hms.dto;

 
import java.math.BigDecimal;

public class CreatePaymentOrderRequest {

    public Long patientId;

    public String patientName;

    public BigDecimal amount;

    public String purpose;

    public String paymentMode;

    public String incomeSource;
}
