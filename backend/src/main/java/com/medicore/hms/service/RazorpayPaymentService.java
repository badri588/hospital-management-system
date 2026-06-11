package com.medicore.hms.service;

 
import com.medicore.hms.dto.CreatePaymentOrderRequest;
import com.medicore.hms.dto.CreatePaymentOrderResponse;
import com.medicore.hms.dto.VerifyPaymentRequest;
import com.medicore.hms.entity.FinanceBill;
import com.medicore.hms.entity.Payment;
import com.medicore.hms.entity.Patient;
import com.medicore.hms.repository.FinanceBillRepository;
import com.medicore.hms.repository.PaymentRepository;
import com.medicore.hms.repository.PatientRepository;
import com.razorpay.Order;
import com.razorpay.RazorpayClient;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.HexFormat;
import java.util.List;

@Service
public class RazorpayPaymentService {

    private final PaymentRepository paymentRepository;
    private final FinanceBillRepository financeBillRepository;
    private final PatientRepository patientRepository;

    @Value("${razorpay.key_id}")
    private String razorpayKeyId;

    @Value("${razorpay.key_secret}")
    private String razorpayKeySecret;

    public RazorpayPaymentService(
            PaymentRepository paymentRepository,
            FinanceBillRepository financeBillRepository,
            PatientRepository patientRepository
    ) {
        this.paymentRepository = paymentRepository;
        this.financeBillRepository = financeBillRepository;
        this.patientRepository = patientRepository;
    }

    public CreatePaymentOrderResponse createOrder(String accountKey, CreatePaymentOrderRequest request) throws Exception {
        if (request.amount == null || request.amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("Valid amount is required.");
        }

        int amountInPaise = request.amount
                .multiply(BigDecimal.valueOf(100))
                .intValueExact();

        String receipt = "receipt_" + System.currentTimeMillis();

        RazorpayClient razorpayClient = new RazorpayClient(razorpayKeyId, razorpayKeySecret);

        JSONObject orderRequest = new JSONObject();
        orderRequest.put("amount", amountInPaise);
        orderRequest.put("currency", "INR");
        orderRequest.put("receipt", receipt);

        Order order = razorpayClient.orders.create(orderRequest);

        Payment payment = new Payment();
        payment.patientId = request.patientId;
        payment.patientName = clean(request.patientName, resolvePatientName(request.patientId));
        payment.purpose = clean(request.purpose, "Hospital Payment");
        payment.paymentMode = clean(request.paymentMode, "Online");
        payment.incomeSource = clean(request.incomeSource, inferIncomeSource(payment.purpose));
        payment.accountKey = clean(accountKey, "");
        payment.receipt = receipt;
        payment.amount = amountInPaise;
        payment.currency = "INR";
        payment.razorpayOrderId = order.get("id");
        payment.status = "CREATED";

        Payment savedPayment = paymentRepository.save(payment);

        return new CreatePaymentOrderResponse(
                savedPayment.id,
                razorpayKeyId,
                savedPayment.razorpayOrderId,
                savedPayment.amount,
                savedPayment.currency,
                savedPayment.receipt,
                savedPayment.status,
                savedPayment.paymentMode,
                savedPayment.incomeSource
        );
    }

    public Payment verifyPayment(String accountKey, VerifyPaymentRequest request) throws Exception {
        if (request.paymentDbId == null) {
            throw new IllegalArgumentException("Payment DB ID is required.");
        }

        if (isBlank(request.razorpayOrderId)
                || isBlank(request.razorpayPaymentId)
                || isBlank(request.razorpaySignature)) {
            throw new IllegalArgumentException("Payment verification details are required.");
        }

        Payment payment = paymentRepository.findById(request.paymentDbId)
                .orElseThrow(() -> new IllegalArgumentException("Payment record not found."));

        if (!payment.razorpayOrderId.equals(request.razorpayOrderId)) {
            throw new IllegalArgumentException("Order ID mismatch.");
        }

        String payload = request.razorpayOrderId + "|" + request.razorpayPaymentId;
        String generatedSignature = hmacSha256(payload, razorpayKeySecret);

        boolean valid = MessageDigest.isEqual(
                generatedSignature.getBytes(StandardCharsets.UTF_8),
                request.razorpaySignature.getBytes(StandardCharsets.UTF_8)
        );

        if (!valid) {
            payment.status = "FAILED";
            payment.razorpayPaymentId = request.razorpayPaymentId;
            payment.razorpaySignature = request.razorpaySignature;
            paymentRepository.save(payment);

            throw new IllegalArgumentException("Payment signature verification failed.");
        }

        payment.status = "PAID";
        payment.razorpayPaymentId = request.razorpayPaymentId;
        payment.razorpaySignature = request.razorpaySignature;
        payment.paymentMode = clean(request.paymentMode, clean(payment.paymentMode, "Online"));
        payment.incomeSource = clean(request.incomeSource, clean(payment.incomeSource, inferIncomeSource(payment.purpose)));
        if (isBlank(payment.accountKey)) {
            payment.accountKey = clean(accountKey, "");
        }
        Payment savedPayment = paymentRepository.save(payment);
        createFinanceBillFromPayment(savedPayment);

        return savedPayment;
    }

    public List<Payment> getAllPayments() {
        return paymentRepository.findAllByOrderByCreatedAtDesc();
    }

    public Payment getPaymentById(Long id) {
        if (id == null) {
            throw new IllegalArgumentException("Payment ID is required.");
        }

        return paymentRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Payment record not found."));
    }

    public List<Payment> getPaymentsByPatient(Long patientId) {
        return paymentRepository.findByPatientIdOrderByCreatedAtDesc(patientId);
    }

    private String hmacSha256(String data, String secret) throws Exception {
        Mac mac = Mac.getInstance("HmacSHA256");
        SecretKeySpec secretKeySpec =
                new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256");

        mac.init(secretKeySpec);

        byte[] hash = mac.doFinal(data.getBytes(StandardCharsets.UTF_8));

        return HexFormat.of().formatHex(hash);
    }

    private boolean isBlank(String value) {
        return value == null || value.trim().isEmpty();
    }

    private String clean(String value, String defaultValue) {
        return value == null || value.trim().isEmpty()
                ? defaultValue
                : value.trim();
    }

    private void createFinanceBillFromPayment(Payment payment) {
        if (payment == null) {
            return;
        }

        FinanceBill financeBill = new FinanceBill();
        financeBill.patientId = payment.patientId;
        financeBill.patient = clean(payment.patientName, resolvePatientName(payment.patientId));
        financeBill.services = clean(payment.purpose, "Hospital Payment");
        financeBill.amount = BigDecimal.valueOf(payment.amount == null ? 0 : payment.amount, 2);
        financeBill.mode = clean(payment.paymentMode, "Online");
        financeBill.status = "Paid";
        financeBill.accountKey = clean(payment.accountKey, "");
        financeBill.incomeSource = clean(payment.incomeSource, inferIncomeSource(financeBill.services));

        FinanceBill savedBill = financeBillRepository.save(financeBill);
        savedBill.billNo = "B-" + String.format("%05d", savedBill.id);
        financeBillRepository.save(savedBill);
    }

    private String inferIncomeSource(String services) {
        if (services == null) {
            return "General Services";
        }

        String text = services.toLowerCase();

        if (text.contains("op amount") || text.contains("admission") || text.contains("op fee")) {
            return "OP Amount";
        }

        if (text.contains("ipd") || text.contains("inpatient") || text.contains("ward") || text.contains("bed")) {
            return "IPD / Inpatient";
        }

        if (text.contains("opd") || text.contains("consult") || text.contains("doctor")) {
            return "OPD Consultation";
        }

        if (text.contains("pharmacy") || text.contains("medicine") || text.contains("drug")) {
            return "Pharmacy";
        }

        if (text.contains("lab") || text.contains("diagnostic") || text.contains("test") || text.contains("scan")) {
            return "Lab / Diagnostics";
        }

        if (text.contains("surgery") || text.contains("operation") || text.contains("ot")) {
            return "Surgery";
        }

        return "General Services";
    }

    private String resolvePatientName(Long patientId) {
        if (patientId == null) {
            return "Patient";
        }

        Patient patient = patientRepository.findById(patientId).orElse(null);
        if (patient == null) {
            return "Patient #" + patientId;
        }

        String firstName = clean(patient.getFirstName(), "");
        String lastName = clean(patient.getLastName(), "");
        String fullName = (firstName + " " + lastName).trim();
        return fullName.isEmpty() ? "Patient #" + patientId : fullName;
    }
}
