package com.medicore.hms.dto;

 
public class VerifyPaymentRequest {

    public Long paymentDbId;

    public String razorpayOrderId;

    public String razorpayPaymentId;

    public String razorpaySignature;

    public String paymentMode;

    public String incomeSource;
}
