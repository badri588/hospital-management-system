package com.medicore.hms.service;

import jakarta.annotation.PostConstruct;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import com.medicore.hms.entity.Appointment;
import com.twilio.Twilio;
import com.twilio.rest.api.v2010.account.Message;
import com.twilio.type.PhoneNumber;

@Service
public class AppointmentSmsService {

    @Value("${twilio.account-sid}")
    private String accountSid;

    @Value("${twilio.auth-token}")
    private String authToken;

    @Value("${twilio.phone-number}")
    private String fromNumber;

    @Value("${twilio.country-code:+91}")
    private String countryCode;

    @PostConstruct
    public void initTwilio() {
        Twilio.init(accountSid, authToken);
    }

    public void sendBookingConfirmation(Appointment appointment) {
        if (appointment == null) {
            throw new IllegalArgumentException("Appointment is required.");
        }

        String mobileNumber = toE164(appointment.getMobileNumber());
        String messageBody = buildConfirmationMessage(appointment);

        Message.creator(
                new PhoneNumber(mobileNumber),
                new PhoneNumber(fromNumber),
                messageBody
        ).create();
    }

    private String buildConfirmationMessage(Appointment appointment) {
        String patientName = safeValue(appointment.getPatientName(), "User");
        String appointmentDate = safeValue(appointment.getAppointmentDate(), "N/A");
        String appointmentTime = safeValue(appointment.getAppointmentTime(), "N/A");
        String doctorName = safeValue(appointment.getDoctorName(), "");

        StringBuilder message = new StringBuilder();
        message.append("Hi ").append(patientName);
        message.append(", your appointment is booked on ");
        message.append(appointmentDate).append(" at ").append(appointmentTime).append(".");

        if (!doctorName.isBlank()) {
            message.append(" Doctor: ").append(doctorName).append(".");
        }

        return message.toString();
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

    private String safeValue(String value, String fallback) {
        return value == null || value.trim().isEmpty() ? fallback : value.trim();
    }
}
