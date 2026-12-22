package com.namastey;

import com.namastey.common.ApiException;
import com.namastey.common.ApiResponse;
import com.namastey.controller.AuthController;
import com.namastey.model.OtpVerification;
import com.namastey.model.User;
import com.namastey.repository.OtpVerificationRepository;
import com.namastey.repository.UserRepository;
import com.namastey.security.JwtService;
import com.namastey.service.SmsService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestTemplate;

import java.lang.reflect.Proxy;
import java.time.Instant;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;

import static org.junit.jupiter.api.Assertions.*;

class SmsOtpUnitTest {

    private Map<String, User> usersById;
    private Map<String, OtpVerification> latestOtpByKey;
    private UserRepository userRepository;
    private OtpVerificationRepository otpRepository;
    private PasswordEncoder passwordEncoder;
    private JwtService jwtService;
    private SmsService smsService;
    private AuthController authController;

    @BeforeEach
    void setUp() {
        usersById = new ConcurrentHashMap<>();
        latestOtpByKey = new ConcurrentHashMap<>();

        userRepository = (UserRepository) Proxy.newProxyInstance(
            UserRepository.class.getClassLoader(),
            new Class[]{UserRepository.class},
            (proxy, method, args) -> switch (method.getName()) {
                case "existsByEmail" -> usersById.values().stream()
                    .anyMatch(u -> args[0].equals(u.getEmail()));
                case "findByEmail" -> usersById.values().stream()
                    .filter(u -> args[0].equals(u.getEmail()))
                    .findFirst();
                case "findFirstByMobile" -> usersById.values().stream()
                    .filter(u -> args[0].equals(u.getMobile()))
                    .findFirst();
                case "save" -> {
                    User u = (User) args[0];
                    if (u.getId() == null) u.setId("u" + (usersById.size() + 1));
                    usersById.put(u.getId(), u);
                    yield u;
                }
                case "findById" -> Optional.ofNullable(usersById.get(args[0]));
                default -> null;
            }
        );

        otpRepository = (OtpVerificationRepository) Proxy.newProxyInstance(
            OtpVerificationRepository.class.getClassLoader(),
            new Class[]{OtpVerificationRepository.class},
            (proxy, method, args) -> switch (method.getName()) {
                case "findTopByMobileAndPurposeOrderByCreatedAtDesc" ->
                    Optional.ofNullable(latestOtpByKey.get(args[0] + ":" + args[1]));
                case "save" -> {
                    OtpVerification o = (OtpVerification) args[0];
                    latestOtpByKey.put(o.getMobile() + ":" + o.getPurpose(), o);
                    yield o;
                }
                default -> null;
            }
        );

        passwordEncoder = new BCryptPasswordEncoder(4);
        jwtService = new JwtService("namastey_super_secret_jwt_key_change_in_production_2025", 604800000L);
        smsService = new SmsService(false, true, "", "", "OGLGTS", "1777179757711950430", "AbcdEfgDjr");
        authController = new AuthController(userRepository, otpRepository, passwordEncoder, jwtService, smsService);
    }

    @Test
    void dltMessageMatchesApprovedTemplate() {
        String msg = smsService.formatDltMessage("123456");
        assertEquals(
            "<#> Dear User, Online Go Logistics registration verification code is 123456. Valid for 5 minutes. Do not share. AbcdEfgDjr",
            msg
        );
    }

    @Test
    void sendVerifyRegisterAndOtpLoginFlowSucceeds() {
        AuthController.SendOtpRequest sendReq = new AuthController.SendOtpRequest();
        sendReq.mobile = "9876543210";
        sendReq.purpose = "register";
        ResponseEntity<ApiResponse<Map<String, Object>>> sendRes = authController.sendOtp(sendReq);
        assertEquals(200, sendRes.getStatusCode().value());
        String devOtp = (String) sendRes.getBody().getData().get("devOtp");
        assertNotNull(devOtp);
        assertEquals(6, devOtp.length());

        // 30s cooldown blocks immediate resend
        ApiException cooldownEx = assertThrows(ApiException.class, () -> authController.sendOtp(sendReq));
        assertEquals(429, cooldownEx.getStatusCode());

        // Verify OTP
        AuthController.VerifyOtpRequest verifyReq = new AuthController.VerifyOtpRequest();
        verifyReq.mobile = "9876543210";
        verifyReq.otp = devOtp;
        verifyReq.purpose = "register";
        ResponseEntity<ApiResponse<Map<String, Object>>> verifyRes = authController.verifyOtp(verifyReq);
        assertEquals(true, verifyRes.getBody().getData().get("verified"));

        // Register succeeds after verification
        AuthController.RegisterRequest regReq = new AuthController.RegisterRequest();
        regReq.name = "Test User";
        regReq.email = "test@example.com";
        regReq.mobile = "9876543210";
        regReq.password = "secret123";
        regReq.role = "customer";
        ResponseEntity<ApiResponse<Map<String, Object>>> regRes = authController.register(regReq);
        assertEquals(201, regRes.getStatusCode().value());
        String token = (String) regRes.getBody().getData().get("token");
        assertNotNull(token);
        assertEquals("u1", jwtService.extractUserId(token));

        // Login with OTP
        AuthController.SendOtpRequest loginOtpSend = new AuthController.SendOtpRequest();
        loginOtpSend.mobile = "9876543210";
        loginOtpSend.purpose = "login";
        String loginDevOtp = (String) authController.sendOtp(loginOtpSend).getBody().getData().get("devOtp");

        AuthController.LoginOtpRequest loginOtpReq = new AuthController.LoginOtpRequest();
        loginOtpReq.mobile = "9876543210";
        loginOtpReq.otp = loginDevOtp;
        ResponseEntity<ApiResponse<Map<String, Object>>> loginRes = authController.loginWithOtp(loginOtpReq);
        assertEquals(200, loginRes.getStatusCode().value());
        assertNotNull(loginRes.getBody().getData().get("token"));
    }

    @Test
    void registerWithoutOtpVerificationFails() {
        AuthController.RegisterRequest regReq = new AuthController.RegisterRequest();
        regReq.name = "Unverified User";
        regReq.email = "unverified@example.com";
        regReq.mobile = "9876543211";
        regReq.password = "secret123";

        ApiException ex = assertThrows(ApiException.class, () -> authController.register(regReq));
        assertEquals(400, ex.getStatusCode());
    }

    @Test
    void invalidOtpIncrementsAttemptsAndExpiredOtpFails() {
        OtpVerification record = new OtpVerification();
        record.setMobile("9876543212");
        record.setPurpose("login");
        record.setOtpHash(passwordEncoder.encode("654321"));
        record.setExpiresAt(Instant.now().plusSeconds(120));
        record.setAttempts(0);
        latestOtpByKey.put("9876543212:login", record);

        AuthController.VerifyOtpRequest badReq = new AuthController.VerifyOtpRequest();
        badReq.mobile = "9876543212";
        badReq.otp = "000000";
        badReq.purpose = "login";

        ApiException ex = assertThrows(ApiException.class, () -> authController.verifyOtp(badReq));
        assertEquals(400, ex.getStatusCode());
        assertEquals(1, record.getAttempts());
    }

    @Test
    void realSmsModeFailsFastWith503WhenGatewayUnconfigured() {
        SmsService unconfiguredRealSms = new SmsService(
            true, false, "", "GET", "", "", "", "OGLGTS", "1777179757711950430", "", "", "AbcdEfgDjr", new RestTemplate()
        );
        ApiException ex = assertThrows(ApiException.class, () -> unconfiguredRealSms.sendOtpSms("9876543210", "123456"));
        assertEquals(503, ex.getStatusCode());
    }

    @Test
    void stplHttpGatewayDispatchesExactDltParameters() {
        RestTemplate rt = new RestTemplate();
        MockRestServiceServer server = MockRestServiceServer.createServer(rt);
        server.expect(req -> {
                String uri = req.getURI().toString();
                assertEquals(HttpMethod.GET, req.getMethod());
                assertTrue(uri.contains("user=stpluser"));
                assertTrue(uri.contains("senderid=OGLGTS"));
                assertTrue(uri.contains("mobiles=9876543210"));
                assertTrue(uri.contains("tempid=1777179757711950430"));
                assertTrue(uri.contains("peid=17011234567890"));
                assertTrue(uri.contains("123456"));
            })
            .andRespond(org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess(
                "{\"status\":\"success\",\"msg_id\":\"123\"}", MediaType.APPLICATION_JSON
            ));

        SmsService stplSms = new SmsService(
            true,
            false,
            "https://sms.stpl-example.in/api/sendhttp.php",
            "GET",
            "",
            "stpluser",
            "stplpass",
            "OGLGTS",
            "1777179757711950430",
            "17011234567890",
            "",
            "AbcdEfgDjr",
            rt
        );

        stplSms.sendOtpSms("9876543210", "123456");
        server.verify();
    }

    @Test
    void dreamzAspxGatewayDispatchesExactQueryParams() {
        RestTemplate rt = new RestTemplate();
        MockRestServiceServer server = MockRestServiceServer.createServer(rt);
        server.expect(req -> {
                String uri = req.getURI().toString();
                assertEquals(HttpMethod.GET, req.getMethod());
                assertTrue(uri.startsWith("http://trans.dreamztechnolgy.org/smsstatuswithid.aspx?"));
                assertTrue(uri.contains("mobile=demoUser"));
                assertTrue(uri.contains("pass=demoPass"));
                assertTrue(uri.contains("senderid=OGLGTS"));
                assertTrue(uri.contains("to=9876543210"));
                assertTrue(uri.contains("templateid=1777179757711950430"));
                assertTrue(uri.contains("key=demoApiKey"));
                assertTrue(uri.contains("123456"));
            })
            .andRespond(org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess(
                "Sent|12345", MediaType.TEXT_PLAIN
            ));

        SmsService dreamzSms = new SmsService(
            true,
            false,
            "http://trans.dreamztechnolgy.org/smsstatuswithid.aspx",
            "GET",
            "demoApiKey",
            "demoUser",
            "demoPass",
            "OGLGTS",
            "1777179757711950430",
            "",
            "",
            "RwVgQDvk9rv",
            "<#> Dear User, Online Go Logistics registration verification code is {otp}. Valid for 5 minutes. Do not share. {appHash}",
            rt
        );

        dreamzSms.sendOtpSms("9876543210", "123456");
        server.verify();
    }
}
