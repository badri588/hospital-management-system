package com.medicore.hms.dto;

 
public class CreatePaymentOrderResponse {

    public Long paymentDbId;
    public String key;
    public String orderId;
    public Integer amount;
    public String currency;
    public String receipt;
    public String status;
    public String paymentMode;
    public String incomeSource;

    public CreatePaymentOrderResponse(
            Long paymentDbId,
            String key,
            String orderId,
            Integer amount,
            String currency,
            String receipt,
            String status,
            String paymentMode,
            String incomeSource
    ) {
        this.paymentDbId = paymentDbId;
        this.key = key;
        this.orderId = orderId;
        this.amount = amount;
        this.currency = currency;
        this.receipt = receipt;
        this.status = status;
        this.paymentMode = paymentMode;
        this.incomeSource = incomeSource;
    }
}
