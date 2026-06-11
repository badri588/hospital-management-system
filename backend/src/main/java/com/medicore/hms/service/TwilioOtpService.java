package com.medicore.hms.service;

 
import com.twilio.Twilio;
import com.twilio.rest.verify.v2.service.Verification;
import com.twilio.rest.verify.v2.service.VerificationCheck;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class TwilioOtpService {

    @Value("${twilio.account-sid}")
    private String accountSid;

    @Value("${twilio.auth-token}")
    private String authToken;

    @Value("${twilio.verify-service-sid:}")
    private String verifyServiceSid;

    @Value("${twilio.country-code:+91}")
    private String countryCode;

    @PostConstruct
    public void initTwilio() {
        Twilio.init(accountSid, authToken);
    }

    public void sendOtp(String mobileNumber) {
        requireVerifyServiceSid();
        String phone = toE164(mobileNumber);

        Verification.creator(
                verifyServiceSid,
                phone,
                "sms"
        ).create();
    }

    public boolean verifyOtp(String mobileNumber, String otp) {
        requireVerifyServiceSid();
        String phone = toE164(mobileNumber);

        VerificationCheck verificationCheck = VerificationCheck.creator(verifyServiceSid)
                .setTo(phone)
                .setCode(otp)
                .create();

        return "approved".equalsIgnoreCase(verificationCheck.getStatus());
    }

    private String toE164(String mobileNumber) {
        if (mobileNumber == null || mobileNumber.trim().isEmpty()) {
            throw new IllegalArgumentException("Mobile number is required.");
        }

        String cleaned = mobileNumber.trim().replaceAll("\\s+", "");

        if (cleaned.startsWith("+")) {
            return cleaned;
        }

        return countryCode + cleaned;
    }

    private void requireVerifyServiceSid() {
        if (verifyServiceSid == null || verifyServiceSid.isBlank()) {
            throw new IllegalStateException("twilio.verify-service-sid is not configured.");
        }
    }
}
