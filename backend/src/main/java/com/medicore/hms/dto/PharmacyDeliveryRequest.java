package com.medicore.hms.dto;

 
public class PharmacyDeliveryRequest {
    public Long patientId;
    public String patientName;
    public String patientMobile;
    public Long drugId;
    public Integer quantity;
    public String paymentMode;
    public String paymentStatus;
    public String razorpayPaymentId;
}
