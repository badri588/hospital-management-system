package com.medicore.hms.dto;

 
import java.math.BigDecimal;

public class DrugRequest {
    public String name;
    public String genericName;
    public String category;
    public String dosageForm;
    public String strength;
    public String unit;
    public BigDecimal purchasePrice;
    public BigDecimal price;
    public String batchNumber;
    public String manufacturerName;
    public String expiry;
    public Integer stock;
    public Integer reorderLevel;
    public String rackLocation;
}
