package com.namastey.controller;

import com.namastey.common.ApiException;
import com.namastey.common.ApiResponse;
import com.namastey.model.OtpVerification;
import com.namastey.model.User;
import com.namastey.repository.OtpVerificationRepository;
import com.namastey.repository.UserRepository;
import com.namastey.security.JwtService;
import com.namastey.service.SmsService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.security.SecureRandom;
import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {
    private static final int OTP_EXPIRY_SECONDS = 300; // 5 minutes (matches DLT template)
    private static final int OTP_RESEND_COOLDOWN_SECONDS = 30;
    private static final int OTP_MAX_ATTEMPTS = 5;
    private static final SecureRandom SECURE_RANDOM = new SecureRandom();

    private final UserRepository userRepository;
    private final OtpVerificationRepository otpRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final SmsService smsService;

    public AuthController(
        UserRepository userRepository,
        OtpVerificationRepository otpRepository,
        PasswordEncoder passwordEncoder,
        JwtService jwtService,
        SmsService smsService
    ) {
        this.userRepository = userRepository;
        this.otpRepository = otpRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.smsService = smsService;
    }

    public static class RegisterRequest {
        @NotBlank(message = "Name is required")
        @Size(min = 2, max = 50, message = "Name must be between 2 and 50 characters")
        public String name;

        @NotBlank(message = "Email is required")
        @Email(message = "Please enter a valid email")
        public String email;

        @NotBlank(message = "Mobile number is required")
        @Pattern(regexp = "^[6-9]\\d{9}$", message = "Please enter a valid 10-digit Indian mobile number")
        public String mobile;

        @NotBlank(message = "Password is required")
        @Size(min = 6, max = 128, message = "Password must be at least 6 characters")
        public String password;

        @Pattern(regexp = "^(customer|artist)$", message = "\"role\" must be one of [customer, artist]")
        public String role = "customer";

        public String otp;
    }

    public static class LoginRequest {
        @NotBlank(message = "Email is required")
        @Email(message = "Please enter a valid email")
        public String email;

        @NotBlank(message = "Password is required")
        public String password;
    }

    public static class SendOtpRequest {
        @NotBlank(message = "Mobile number is required")
        @Pattern(regexp = "^[6-9]\\d{9}$", message = "Please enter a valid 10-digit Indian mobile number")
        public String mobile;

        @Pattern(regexp = "^(register|login|verify_mobile)$", message = "Invalid OTP purpose")
        public String purpose = "register";
    }

    public static class VerifyOtpRequest {
        @NotBlank(message = "Mobile number is required")
        @Pattern(regexp = "^[6-9]\\d{9}$", message = "Please enter a valid 10-digit Indian mobile number")
        public String mobile;

        @NotBlank(message = "OTP is required")
        @Pattern(regexp = "^\\d{6}$", message = "OTP must be a 6-digit code")
        public String otp;

        @Pattern(regexp = "^(register|login|verify_mobile)$", message = "Invalid OTP purpose")
        public String purpose = "register";
    }

    public static class LoginOtpRequest {
        @NotBlank(message = "Mobile number is required")
        @Pattern(regexp = "^[6-9]\\d{9}$", message = "Please enter a valid 10-digit Indian mobile number")
        public String mobile;

        @NotBlank(message = "OTP is required")
        @Pattern(regexp = "^\\d{6}$", message = "OTP must be a 6-digit code")
        public String otp;
    }

    @PostMapping("/send-otp")
    public ResponseEntity<ApiResponse<Map<String, Object>>> sendOtp(@Valid @RequestBody SendOtpRequest req) {
        String mobile = req.mobile.trim();
        String purpose = (req.purpose == null || req.purpose.isBlank()) ? "register" : req.purpose.trim();

        if ("login".equals(purpose) && userRepository.findFirstByMobile(mobile).isEmpty()) {
            throw new ApiException(404, "No account found with this mobile number. Please register first.");
        }

        otpRepository.findTopByMobileAndPurposeOrderByCreatedAtDesc(mobile, purpose).ifPresent(existing -> {
            if (!existing.isVerified() && existing.getLastSentAt() != null) {
                long elapsed = Instant.now().getEpochSecond() - existing.getLastSentAt().getEpochSecond();
                if (elapsed < OTP_RESEND_COOLDOWN_SECONDS) {
                    long wait = OTP_RESEND_COOLDOWN_SECONDS - elapsed;
                    throw new ApiException(429, "Please wait " + wait + "s before requesting another OTP.");
                }
            }
        });

        String otp = String.valueOf(100000 + SECURE_RANDOM.nextInt(900000));
        Instant now = Instant.now();

        OtpVerification record = new OtpVerification();
        record.setMobile(mobile);
        record.setPurpose(purpose);
        record.setOtpHash(passwordEncoder.encode(otp));
        record.setLastSentAt(now);
        record.setExpiresAt(now.plusSeconds(OTP_EXPIRY_SECONDS));
        record.setAttempts(0);
        record.setVerified(false);
        otpRepository.save(record);

        smsService.sendOtpSms(mobile, otp);

        Map<String, Object> data = new LinkedHashMap<>();
        data.put("mobile", mobile);
        data.put("purpose", purpose);
        data.put("expiresInSeconds", OTP_EXPIRY_SECONDS);
        if (smsService.isDevMode()) {
            data.put("devOtp", otp);
        }

        return ResponseEntity.ok(ApiResponse.ok("OTP sent to +91 " + mobile + ".", data));
    }

    @PostMapping("/verify-otp")
    public ResponseEntity<ApiResponse<Map<String, Object>>> verifyOtp(@Valid @RequestBody VerifyOtpRequest req) {
        String mobile = req.mobile.trim();
        String purpose = (req.purpose == null || req.purpose.isBlank()) ? "register" : req.purpose.trim();

        verifyOtpCode(mobile, req.otp.trim(), purpose);

        userRepository.findFirstByMobile(mobile).ifPresent(u -> {
            u.setIsMobileVerified(true);
            userRepository.save(u);
        });

        return ResponseEntity.ok(ApiResponse.ok("Mobile number verified successfully.", Map.of(
            "verified", true,
            "mobile", mobile,
            "purpose", purpose
        )));
    }

    @PostMapping("/login-otp")
    public ResponseEntity<ApiResponse<Map<String, Object>>> loginWithOtp(@Valid @RequestBody LoginOtpRequest req) {
        String mobile = req.mobile.trim();
        verifyOtpCode(mobile, req.otp.trim(), "login");

        User user = userRepository.findFirstByMobile(mobile)
            .orElseThrow(() -> new ApiException(404, "No account found with this mobile number."));

        if (!Boolean.TRUE.equals(user.getIsActive())) {
            throw new ApiException(403, "Your account has been deactivated. Contact support.");
        }

        user.setIsMobileVerified(true);
        userRepository.save(user);

        String token = jwtService.generateToken(user.getId());
        return ResponseEntity.ok(ApiResponse.ok("Login successful.", Map.of("user", user, "token", token)));
    }

    @PostMapping("/register")
    public ResponseEntity<ApiResponse<Map<String, Object>>> register(@Valid @RequestBody RegisterRequest req) {
        String normalizedEmail = req.email.trim().toLowerCase();
        String mobile = req.mobile.trim();

        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new ApiException(409, "An account with this email already exists.");
        }

        if (req.otp != null && !req.otp.isBlank()) {
            verifyOtpCode(mobile, req.otp.trim(), "register");
        } else {
            OtpVerification latest = otpRepository.findTopByMobileAndPurposeOrderByCreatedAtDesc(mobile, "register")
                .orElseThrow(() -> new ApiException(400, "Please verify your mobile number via SMS OTP first."));
            if (!latest.isVerified() || latest.getVerifiedAt() == null
                || latest.getVerifiedAt().isBefore(Instant.now().minusSeconds(600))) {
                throw new ApiException(400, "Mobile OTP verification expired or incomplete. Please verify again.");
            }
        }

        String safeRole = "artist".equals(req.role) ? "artist" : "customer";
        User user = new User();
        user.setName(req.name.trim());
        user.setEmail(normalizedEmail);
        user.setMobile(mobile);
        user.setPassword(passwordEncoder.encode(req.password));
        user.setRole(safeRole);
        user.setIsActive(true);
        user.setIsMobileVerified(true);

        User saved = userRepository.save(user);
        String token = jwtService.generateToken(saved.getId());

        return ResponseEntity.status(201).body(
            ApiResponse.created("Registration successful.", Map.of("user", saved, "token", token))
        );
    }

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<Map<String, Object>>> login(@Valid @RequestBody LoginRequest req) {
        String normalizedEmail = req.email.trim().toLowerCase();
        User user = userRepository.findByEmail(normalizedEmail)
            .orElseThrow(() -> new ApiException(401, "Invalid email or password."));

        if (!Boolean.TRUE.equals(user.getIsActive())) {
            throw new ApiException(403, "Your account has been deactivated. Contact support.");
        }

        if (!passwordEncoder.matches(req.password, user.getPassword())) {
            throw new ApiException(401, "Invalid email or password.");
        }

        String token = jwtService.generateToken(user.getId());
        return ResponseEntity.ok(ApiResponse.ok("Login successful.", Map.of("user", user, "token", token)));
    }

    @GetMapping("/me")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getMe(@AuthenticationPrincipal User currentUser) {
        User user = userRepository.findById(currentUser.getId())
            .orElseThrow(() -> new ApiException(404, "User not found."));
        return ResponseEntity.ok(ApiResponse.ok("User fetched.", Map.of("user", user)));
    }

    private void verifyOtpCode(String mobile, String otp, String purpose) {
        OtpVerification record = otpRepository.findTopByMobileAndPurposeOrderByCreatedAtDesc(mobile, purpose)
            .orElseThrow(() -> new ApiException(400, "No OTP found for this mobile number. Please request a new OTP."));

        if (record.isVerified()) {
            throw new ApiException(400, "This OTP has already been used. Please request a new OTP.");
        }

        if (record.getExpiresAt() == null || record.getExpiresAt().isBefore(Instant.now())) {
            throw new ApiException(400, "OTP has expired. Please request a new OTP.");
        }

        if (record.getAttempts() >= OTP_MAX_ATTEMPTS) {
            throw new ApiException(429, "Too many failed attempts. Please request a new OTP.");
        }

        if (!passwordEncoder.matches(otp, record.getOtpHash())) {
            record.setAttempts(record.getAttempts() + 1);
            otpRepository.save(record);
            int remaining = Math.max(0, OTP_MAX_ATTEMPTS - record.getAttempts());
            throw new ApiException(400, "Invalid OTP. " + remaining + " attempt(s) remaining.");
        }

        record.setVerified(true);
        record.setVerifiedAt(Instant.now());
        otpRepository.save(record);
    }
}
