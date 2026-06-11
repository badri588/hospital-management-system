package com.medicore.hms.controller;

 
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RestController;

import com.medicore.hms.dto.CreatePaymentOrderRequest;
import com.medicore.hms.dto.VerifyPaymentRequest;
import com.medicore.hms.entity.Payment;
import com.medicore.hms.service.RazorpayPaymentService;

@RestController
@RequestMapping("/api/payments")
@CrossOrigin(origins = "*")
public class PaymentController {

    private final RazorpayPaymentService razorpayPaymentService;

    public PaymentController(RazorpayPaymentService razorpayPaymentService) {
        this.razorpayPaymentService = razorpayPaymentService;
    }

    @PostMapping("/create-order")
    public ResponseEntity<?> createOrder(
            @RequestHeader(value = "X-Hospital-Account", required = false) String accountKey,
            @RequestBody CreatePaymentOrderRequest request) {
        try {
            return ResponseEntity
                    .status(HttpStatus.CREATED)
                    .body(razorpayPaymentService.createOrder(accountKey, request));
        } catch (IllegalArgumentException exception) {
            return badRequest(exception.getMessage());
        } catch (Exception exception) {
            return serverError("Unable to create Razorpay order.");
        }
    }

    @PostMapping("/verify")
    public ResponseEntity<?> verifyPayment(
            @RequestHeader(value = "X-Hospital-Account", required = false) String accountKey,
            @RequestBody VerifyPaymentRequest request) {
        try {
            Payment payment = razorpayPaymentService.verifyPayment(accountKey, request);

            Map<String, Object> response = new LinkedHashMap<>();
            response.put("message", "Payment verified successfully.");
            response.put("payment", payment);

            return ResponseEntity.ok(response);
        } catch (IllegalArgumentException exception) {
            return badRequest(exception.getMessage());
        } catch (Exception exception) {
            return serverError("Unable to verify payment.");
        }
    }

    @GetMapping
    public ResponseEntity<List<Payment>> getAllPayments() {
        return ResponseEntity.ok(razorpayPaymentService.getAllPayments());
    }

    @GetMapping("/{paymentId}")
    public ResponseEntity<Payment> getPaymentById(@PathVariable Long paymentId) {
        return ResponseEntity.ok(razorpayPaymentService.getPaymentById(paymentId));
    }

    @GetMapping("/patient/{patientId}")
    public ResponseEntity<List<Payment>> getPaymentsByPatient(@PathVariable Long patientId) {
        return ResponseEntity.ok(razorpayPaymentService.getPaymentsByPatient(patientId));
    }

    private ResponseEntity<Map<String, String>> badRequest(String message) {
        Map<String, String> error = new LinkedHashMap<>();
        error.put("message", message);
        return ResponseEntity.badRequest().body(error);
    }

    private ResponseEntity<Map<String, String>> serverError(String message) {
        Map<String, String> error = new LinkedHashMap<>();
        error.put("message", message);
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
    }
}
